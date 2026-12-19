// Only the hosted World page connects. The standalone file and journey
// preview keep their own browser classes and never send sample pilots.
if (/^https?:$/.test(location.protocol) && document.documentElement.hasAttribute('data-site-unlocked')) window.WorldSync = (() => {
    'use strict';
    const config = {
        apiKey: "AIzaSyCEGrh2SIC20vJj_nLm4x34ok01srxip7I",
        authDomain: "paul-s-2026.firebaseapp.com",
        projectId: "paul-s-2026",
        storageBucket: "paul-s-2026.firebasestorage.app",
        messagingSenderId: "524167059781",
        appId: "1:524167059781:web:57347f46b29c9d4a49862c"
    };
    const sdk = 'https://www.gstatic.com/firebasejs/10.8.1/firebase-';
    const collection = 'balloon_world';
    const documentId = 'current_class';

    function create({key,readClass,uid,maxPoints,receive,status}) {
        const backupKey = key+':before-sync';
        let transaction, unsubscribe, latest, loading = false, writing = false, retryTimer;
        let state = 'connecting';
        const readLocal = () => JSON.parse(localStorage.getItem(key));
        const clean = data => readClass(JSON.stringify(data));
        const same = (a,b) => JSON.stringify(a)===JSON.stringify(b);
        function report(next) {
            state = next;
            let hasBackup = false;
            try { hasBackup = !!localStorage.getItem(backupKey); }
            catch { next = 'denied'; }
            status(next,hasBackup);
        }

        // Persist each edit and its unique ID in the same localStorage write.
        // A reload or a dropped acknowledgement can safely retry the batch.
        function encode(pilots,previous,change) {
            const local = previous && JSON.parse(previous);
            const sync = local?.sync || {revision:0,pending:[]};
            if (local?.pilots.length && !local.sync) sync.pending.push({token:uid(),kind:'seed',pilots:local.pilots});
            sync.pending.push({...change,token:uid()});
            return JSON.stringify({version:1,pilots,sync});
        }
        function decode(snapshot) {
            const data = snapshot.exists() ? snapshot.data() : {version:1,pilots:[]};
            const pilots = clean(data);
            const revision = data.revision ?? 0, resetAt = data.resetAt ?? 0, recent = data.recent ?? [];
            if (!Number.isSafeInteger(revision) || !Number.isSafeInteger(resetAt) ||
                !Array.isArray(recent) || !recent.every(id => typeof id==='string')) throw Error('Invalid World data');
            return {version:1,pilots,revision,resetAt,recent};
        }

        // Apply intent to the latest server roster, never replace a colleague's
        // whole class just because this browser gave one student a point.
        function merge(server,{revision,pending}) {
            const changes = pending.filter(op => !server.recent.includes(op.token));
            if (!changes.length) return server;
            // Only a retry of the latest transaction may carry a reset across
            // revisions. An older acknowledged token never authorises a wipe.
            const continued = pending.some(op => op.token===server.recent.at(-1));
            if (revision>server.revision || (revision<server.resetAt && !continued)) return null;
            let pilots = server.pilots;
            let resetAt = server.resetAt;
            const nextRevision = server.revision+1;
            for (const op of changes) {
                const current = pilots.find(p => p.id===op.id);
                switch (op.kind) {
                    case 'seed':
                        if (server.revision || pilots.length) return null;
                        pilots = op.pilots;
                        break;
                    case 'create':
                        if (pilots.some(p => p.id===op.pilot.id)) return null;
                        pilots = [...pilots,op.pilot];
                        break;
                    case 'edit':
                        if (!current) return null;
                        pilots = pilots.map(p => p===current ? {...op.pilot,points:p.points} : p);
                        break;
                    case 'score':
                        if (!current) return null;
                        pilots = pilots.map(p => p===current ?
                            {...p,points:Math.max(0,Math.min(maxPoints,p.points+op.delta))} : p);
                        break;
                    case 'remove':
                        pilots = pilots.filter(p => p!==current);
                        break;
                    case 'reset':
                    case 'replace':
                        if (revision!==server.revision && !continued) return null;
                        pilots = op.kind==='reset' ? pilots.map(p => ({...p,points:0})) : op.pilots;
                        resetAt = nextRevision;
                        break;
                    default: throw Error('Unknown World change');
                }
            }
            if (pilots.length>36 || new Set(pilots.map(p => p.name.toLowerCase())).size!==pilots.length) return null;
            return {version:1,pilots:clean({version:1,pilots}),revision:nextRevision,resetAt,
                recent:[...(resetAt===nextRevision ? [] : server.recent),...changes.map(op => op.token)].slice(-128)};
        }

        function remember(server) {
            if (!latest || server.revision>=latest.revision) latest = server;
        }
        function store(pilots,revision,pending=[]) {
            const value = JSON.stringify({version:1,pilots,sync:{revision,pending}});
            if (value!==localStorage.getItem(key)) {
                localStorage.setItem(key,value);
                receive(value);
            }
        }
        function conflict(local) {
            // Never upload a stale copy over a reset or a different existing class.
            localStorage.setItem(backupKey,JSON.stringify({version:1,pilots:local.pilots}));
            store(latest.pilots,latest.revision);
            report('conflict');
        }
        function failed(error) {
            clearTimeout(retryTimer);
            if (error.code==='permission-denied' || error.code?.startsWith('auth/')) {
                report('denied');
            } else {
                report('offline');
                retryTimer = setTimeout(connect,30000);
            }
        }

        async function flush() {
            if (writing || !latest || !transaction) return;
            writing = true;
            try {
                const local = readLocal();
                if (local && !local.sync) {
                    // First visit with a browser-only class. Seed only an unused
                    // World, and never interpret a confirmed empty class as unused.
                    if (!local.pilots.length) {
                        if (latest.revision || latest.pilots.length) store(latest.pilots,latest.revision);
                    } else if (!latest.revision && !latest.pilots.length) {
                        store(clean(local),0,[{kind:'seed',token:uid(),pilots:clean(local)}]);
                    } else if (!same(clean(local),latest.pilots)) {
                        conflict(local);
                        return;
                    } else store(latest.pilots,latest.revision);
                }
                const batch = readLocal()?.sync;
                if (!batch?.pending.length) {
                    // Another open tab can update storage before this tab's snapshot arrives.
                    if (batch?.revision>latest.revision) return;
                    if (latest.revision || latest.pilots.length) store(latest.pilots,latest.revision);
                    report('synced');
                    return;
                }
                report('saving');
                const result = await transaction(batch);
                remember(result.server);
                const current = readLocal();
                if (!current?.sync) return;
                if (current.sync.revision>latest.revision) return;
                if (result.conflict) {
                    conflict(current);
                    return;
                }
                // Keep taps made while the request was in flight.
                const sent = new Set(batch.pending.map(op => op.token));
                const rest = current.sync.pending.filter(op => !sent.has(op.token));
                if (rest.length) {
                    store(current.pilots,result.server.revision,rest);
                    queueMicrotask(flush);
                } else {
                    store(latest.pilots,latest.revision);
                    report('synced');
                }
            } catch (error) { failed(error); }
            finally { writing = false; }
        }

        async function connect() {
            if (loading || writing) return;
            loading = true;
            clearTimeout(retryTimer);
            unsubscribe?.();
            latest = transaction = null;
            report('connecting');
            try {
                const [appSDK,authSDK,dbSDK] = await Promise.all(
                    ['app','auth','firestore'].map(name => import(sdk+name+'.js')));
                const app = appSDK.initializeApp(config);
                const auth = authSDK.getAuth(app);
                await auth.authStateReady();
                if (!auth.currentUser) await authSDK.signInAnonymously(auth);
                const db = dbSDK.getFirestore(app);
                const ref = dbSDK.doc(db,collection,documentId);
                transaction = batch => dbSDK.runTransaction(db, async tx => {
                    const server = decode(await tx.get(ref));
                    const next = merge(server,batch);
                    if (!next) return {server,conflict:true};
                    if (next!==server) tx.set(ref,next);
                    return {server:next};
                });
                unsubscribe = dbSDK.onSnapshot(ref,{includeMetadataChanges:true},snapshot => {
                    if (snapshot.metadata.hasPendingWrites) return;
                    if (snapshot.metadata.fromCache) {
                        report('offline');
                        return;
                    }
                    try { remember(decode(snapshot)); }
                    catch { report('invalid'); return; }
                    flush();
                },failed);
            } catch (error) { failed(error); }
            finally { loading = false; }
        }
        function queued() {
            if (state!=='denied' && state!=='invalid') {
                if (latest) report('saving');
                queueMicrotask(flush);
            }
        }
        window.addEventListener('online',connect);
        window.addEventListener('storage',event => {
            if (event.key===key && event.newValue && event.newValue===localStorage.getItem(key)) {
                receive(event.newValue);
                flush();
            }
        });
        return {connect,encode,queued,backup:() => localStorage.getItem(backupKey)};
    }
    return {create};
})();
