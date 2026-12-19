// Run with Node, Playwright and Edge. Every request is fulfilled locally or blocked.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const key = 'timetable-hub:sky-rally:/world.html:v1';

// sessionStorage stands in for the remote document across reloads. The page
// uses localStorage for its own cache, which we can discard independently.
const firebase = `
export const initializeApp = config => config;
export const getAuth = () => ({authStateReady: async () => {}});
export const signInAnonymously = async auth => { auth.currentUser = {uid:'test'}; };
export const getFirestore = app => app;
export function doc(db,collection,id) {
    const ref = collection+'/'+id;
    if (ref!=='balloon_world/current_class') throw Error('Unexpected class document '+ref);
    return ref;
}
const read = () => JSON.parse(sessionStorage.remote || 'null');
const snapshot = (data,metadata={}) => ({metadata,exists:() => !!data,data:() => structuredClone(data)});
export function onSnapshot(ref,options,listener) {
    window.publish = (data,metadata) => listener(snapshot(data,metadata));
    window.addRemote = points => {
        const data = read();
        data.pilots[0].points += points;
        data.revision++;
        sessionStorage.remote = JSON.stringify(data);
    };
    window.publish(read());
    return () => {};
}
export async function runTransaction(db,update) {
    if (window.disconnected) throw Object.assign(new Error('Offline'),{code:'unavailable'});
    let next;
    const result = await update({
        get: async () => snapshot(read()),
        set: (ref,data) => { next = data; }
    });
    if (next) {
        sessionStorage.writes = Number(sessionStorage.writes || 0)+1;
        window.beforeAck = localStorage.getItem('${key}');
        window.publish(next,{hasPendingWrites:true});
        sessionStorage.remote = JSON.stringify(next);
        window.publish(next);
    }
    return result;
}`;

(async () => {
    const root = path.resolve(__dirname, '..');
    const base = 'http://127.0.0.1/';
    const browser = await chromium.launch({channel:'msedge',headless:true});
    const errors = [];
    let imports = 0;
    try {
        const context = await browser.newContext({reducedMotion:'reduce',hasTouch:true,serviceWorkers:'block'});
        await context.route('**/*', route => {
            const url = route.request().url();
            if (/^https:\/\/www\.gstatic\.com\/firebasejs\/[\d.]+\/firebase-(app|auth|firestore)\.js$/.test(url)) {
                imports++;
                return route.fulfill({contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'},body:firebase});
            }
            const file = path.resolve(root,new URL(url).pathname.slice(1));
            if (url.startsWith(base) && file.startsWith(root+path.sep) && fs.statSync(file,{throwIfNoEntry:false})?.isFile()) {
                return route.fulfill({path:file});
            }
            errors.push(url);
            return route.abort();
        });
        const page = await context.newPage();
        page.setDefaultTimeout(8000);
        page.on('pageerror',error => errors.push(error.message));
        const tap = selector => page.locator(selector).tap();
        const flights = page.locator('#sky .flight');
        const writes = () => page.evaluate(() => Number(sessionStorage.writes || 0));
        async function synced(count) {
            await page.waitForFunction(([key,count]) => {
                const local = JSON.parse(localStorage.getItem(key));
                return window.publish && Number(sessionStorage.writes)===count && !local?.sync?.pending.length &&
                    local?.sync?.revision===JSON.parse(sessionStorage.remote).revision;
            },[key,count]);
            const {remote,local} = await page.evaluate(key => ({
                remote:JSON.parse(sessionStorage.remote),local:JSON.parse(localStorage.getItem(key))
            }),key);
            assert.deepEqual(local.pilots,remote.pilots);
            return remote.pilots;
        }

        await page.goto(base+'world.html',{waitUntil:'commit'});
        await page.waitForURL('**/password.html*');
        assert.equal(imports,0,'Locked visits must not initialise Firebase');
        await page.evaluate(() => localStorage.setItem('timetable-hub:access:/:v1','unlocked'));
        await page.goto(base+'world.html');
        await page.waitForFunction(() => !!window.publish);
        assert.equal(await page.locator('#still').isChecked(),true);
        await tap('#roster');
        await tap('#list li:first-child [aria-label$="5 points"]');
        assert.equal(await writes(),0,'Sample awards must stay local');

        await tap('#create');
        await page.fill('#pilotName','Ava');
        await tap('#buildTab');
        await tap('#builder [data-field="shape"][data-index="2"]');
        await tap('#launch');
        const [ava] = await synced(1);
        assert.equal(ava.name,'Ava');
        assert.equal(ava.points,0);
        assert.equal(ava.design.shape,2);
        assert.equal(await flights.count(),1);

        // An unconfirmed snapshot must not replace the saved roster.
        await page.evaluate(() => {
            const pending = {...JSON.parse(sessionStorage.remote),revision:99,pilots:[]};
            window.publish(pending,{hasPendingWrites:true});
            window.publish(pending,{fromCache:true});
            window.publish(JSON.parse(sessionStorage.remote));
        });
        assert.deepEqual(await synced(1),[ava]);

        // A second teacher has awarded three points since our last snapshot.
        await page.evaluate(() => window.addRemote(3));
        await flights.tap();
        await tap('#profile [data-delta="5"]');
        assert.deepEqual(await synced(2),[{...ava,points:8}]);
        assert.equal(await flights.locator('.tag b').textContent(),'8');

        // Recover as if the browser closed before receiving its score acknowledgement.
        await page.evaluate(key => localStorage.setItem(key,window.beforeAck),key);
        await page.reload();
        assert.deepEqual(await synced(2),[{...ava,points:8}]);

        await tap('#roster');
        await tap('#previewSize');
        assert.equal(await flights.count(),30);
        await tap('#roster');
        await tap('#list li:first-child [aria-label$="5 points"]');
        await page.evaluate(() => { window.addRemote(2); window.publish(JSON.parse(sessionStorage.remote)); });
        assert.equal(await flights.count(),30);
        await tap('#roster');
        await tap('#start');
        assert.deepEqual(await synced(2),[{...ava,points:10}]);
        assert.equal(await flights.locator('.tag b').textContent(),'10');

        await page.evaluate(key => localStorage.removeItem(key),key);
        await page.reload();
        assert.deepEqual(await synced(2),[{...ava,points:10}]);
        await flights.locator('canvas.custom').waitFor();
        await tap('#roster');
        await tap('#reset');
        await tap('#proceed');
        assert.deepEqual(await synced(3),[ava]);
        await tap('#roster');
        await tap('#clearClass');
        await tap('#confirm [data-close]');
        assert.deepEqual(await synced(3),[ava]);
        await tap('#clearClass');
        await tap('#proceed');
        assert.deepEqual(await synced(4),[]);

        // An older browser with a pre-sync class must not reseed after deletion.
        await page.evaluate(([key,pilot]) => localStorage.setItem(key,JSON.stringify({version:1,pilots:[pilot]})),[key,ava]);
        await page.reload();
        await page.locator('#empty').waitFor();
        assert.deepEqual(await synced(4),[]);
        assert.equal(await flights.count(),0);
        await tap('#roster');
        assert.equal(await page.locator('#priorBackup').isVisible(),true);

        // A browser-only class can seed an unused World. The new design
        // choices and neutrals must survive migration, editing and retries.
        const migrated = {...ava,scarf:9,paint:10,points:12,
            design:{shape:11,pattern:15,primary:16,secondary:31,logo:39,trim:11}};
        await page.evaluate(([key,pilot]) => {
            sessionStorage.remote = JSON.stringify({version:1,pilots:[],revision:0,resetAt:0,recent:[]});
            localStorage.setItem(key,JSON.stringify({version:1,pilots:[pilot]}));
        },[key,migrated]);
        await page.reload();
        assert.deepEqual(await synced(5),[migrated]);
        await flights.tap();
        await tap('#edit');
        await page.fill('#pilotName','Sky');
        await tap('#launch');
        assert.deepEqual(await synced(6),[{...migrated,name:'Sky'}]);
        await page.evaluate(() => {window.disconnected = true;});
        await flights.tap();
        await tap('#profile [data-delta="5"]');
        await page.waitForSelector('#roster[data-sync=offline]');
        assert.equal(await writes(),6);
        assert.equal(await flights.locator('.tag b').textContent(),'17');
        await page.reload();
        assert.deepEqual(await synced(7),[{...migrated,name:'Sky',points:17}]);
        await tap('#roster');
        await tap('#list .remove');
        await tap('#proceed');
        assert.deepEqual(await synced(8),[]);
        assert.deepEqual(errors,[]);
        console.log('World sync, previews, concurrent awards, resets, migration and offline retry passed.');
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
