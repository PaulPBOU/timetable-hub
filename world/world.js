(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const icons = {
        plus: 'M12 4v16M4 12h16',
        close: 'M5 5l14 14M19 5 5 19',
        people: 'M15 20v-1a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v1M12 7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M16 4a3.5 3.5 0 0 1 0 7M18 14a5 5 0 0 1 4 5v1',
        music: 'M9 17V5l12-2v12M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M9 9l12-2',
        pause: 'M7 5h2v14H7zM15 5h2v14h-2z',
        sliders: 'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
        expand: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
        shrink: 'M4 9h5V4M15 4v5h5M20 15h-5v5M9 20v-5H4',
        dice: 'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3ZM7.5 7.5h.2M16.3 7.5h.2M12 12h.2M7.5 16.5h.2M16.3 16.5h.2',
        keyboard: 'M2 5h20v14H2ZM5 9h.1M9 9h.1M13 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15.5h8',
        pilot: 'M4 10a8 8 0 0 1 16 0v5a8.2 7 0 0 1-16 0zM2 10h20M9 14v1m6-1v1M7 6l2-1',
        balloon: 'M10 17h4M10 20h4v2h-4zM9 16C0 8 5 2 12 2s12 6 3 14M12 2c-3 2-4 7-1 14M12 2c3 2 4 7 1 14',
        gallery: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
        undo: 'M9 4 3 10l6 6M4 10h10a6 6 0 0 1 0 12h-2',
        shape: 'M8 2 2 12h12L8 2ZM22 16a5.5 5.5 0 1 1-11 0 5.5 5.5 0 1 1 11 0Z',
        fabric: 'M5 3h16l-2 16H3zM7 20l-3 2m8-2-3 2m8-2-3 2M5 10l4-3 3 4 4-3 4 4M4 15l4-3 3 4 4-3 4 4',
        star: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1Z',
        trim: 'M2 4q10 6 20 0M3 5l1 9 5-6M9 8l3 10 3-10M15 8l5 6 1-9',
        swap: 'M3 8h17l-5-5M21 16H4l5 5',
        up: 'M12 20V4M5 11l7-7 7 7',
        tick: 'M4 12l5 5L20 6',
        edit: 'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4',
        trash: 'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7',
        wind: 'M3 8h9a3 3 0 1 0-3-3M3 12h16a2.5 2.5 0 1 0-2-4M4 16h9a3 3 0 1 1-3 3',
        rain: 'M6 14a4 4 0 1 1 0-8 6 6 0 0 1 11-.1 4 4 0 1 1 1 8zM8 17l-1 3m6-3-1 4m5-4-1 3'
    };
    const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + icons[name] + '"/></svg>';
    document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
    document.querySelectorAll('[data-close]').forEach(el => el.onclick = () => el.closest('dialog').close());

    const cue = name => SkyAmbience.effect(name);
    function scoreSound(delta) {
        if (delta) cue(delta<0 ? 'minus' : delta>1 ? 'bonus' : 'plus');
    }
    // Listen once for touch, mouse and keyboard activation. Actions that
    // change the class play their cue separately, after a successful save.
    const controls = {
        create:'open',firstPilot:'open',add:'open',edit:'open',roster:'open',audioOptions:'open',
        dismiss:'close',fullscreen:'tap',keyboard:'open',clearTyped:'undo',space:'key',done:'save',
        shuffle:'shuffle',undoLook:'undo',swapColours:'colour',reset:'open',restore:'open',
        backup:'save',priorBackup:'save',clearClass:'open',retrySync:'tap',
        previewSize:'shuffle',pilotTab:'tap',styleTab:'tap',buildTab:'tap'
    };
    const fields = {shape:'pilot',pattern:'fabric',primary:'colour',secondary:'colour',logo:'logo',trim:'fabric'};
    document.addEventListener('click',event => {
        const btn = event.target.closest('button');
        if (!btn || btn.disabled) return;
        if (btn.matches('[data-close]')) return cue('close');
        if (btn.matches('#sound,#toggleAudio,[data-track]')) return cue('tap');
        if (btn.matches('[aria-pressed=true]')) return;
        if (btn.dataset.field) return cue(fields[btn.dataset.field]);
        if (btn.closest('#choices')) return cue(tab==='pilot' ? 'pilot' : 'fabric');
        if (btn.closest('#colours')) return cue('colour');
        if (btn.closest('#keypad,#numberPad')) return cue('key');
        if (btn.dataset.part) return cue('tap');
        if (btn.matches('.remove')) return cue('open');
        if (btn.id==='switchSky') return cue($('skyStatus').textContent==='Daytime' ? 'night' : 'day');
        if (controls[btn.id]) cue(controls[btn.id]);
    },true);
    document.addEventListener('cancel',() => cue('close'),true);

    function element(tag, className, text) {
        const node = document.createElement(tag);
        node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }
    function button(className, label, action) {
        const btn = element('button',className,label);
        btn.onclick = action;
        return btn;
    }
    function notice(message, error=false) {
        const box = $(error ? 'error':'toast');
        const parent = [...document.querySelectorAll('dialog[open]')].at(-1);
        (parent || $('world')).append(box);
        box.hidden = false;
        box.textContent = message;
        clearTimeout(box.timeout);
        box.timeout = setTimeout(() => box.hidden = true,error?5000:2400);
    }
    function ask(title, message, action, accept, destructive=false) {
        $('promptTitle').textContent = title;
        $('promptMessage').textContent = message;
        $('proceed').textContent = action;
        $('proceed').classList.toggle('danger',destructive);
        $('proceed').onclick = () => {
            $('confirm').close();
            accept();
        };
        $('confirm').showModal();
    }

    const limit = 36;
    const maxPoints = 99999;
    const key = 'timetable-hub:sky-rally:' + location.pathname + ':v1';
    const cleanName = name => name.trim().replace(/\s+/g,' ');
    const uid = () => crypto.randomUUID?.() ?? Date.now().toString(36)+Math.random().toString(36).slice(2);
    function readClass(json) {
        const data = JSON.parse(json);
        if (data.version !== 1 || !Array.isArray(data.pilots) || data.pilots.length > limit) throw Error();
        const valid = (num,max) => Number.isInteger(num) && num >= 0 && num <= max;
        const seen = new Set();
        return data.pilots.map(({id,name,pilot,style,scarf,paint,points,design}) => {
            if (typeof id !== 'string' || !/^[\w-]{1,70}$/.test(id) || seen.has(id)
                || typeof name !== 'string' || !cleanName(name) || name.length > 16
                || !valid(pilot,15) || !valid(style,15)
                || !valid(scarf,Balloons.colours.length-1) || !valid(paint,Balloons.colours.length-1)
                || !valid(points,maxPoints)) throw Error();
            seen.add(id);
            const entry = {id,name:cleanName(name),pilot,style,scarf,paint,points};
            if (design!==undefined) entry.design = BalloonDesigner.read(design);
            return entry;
        });
    }
    const serialise = pilots => JSON.stringify({version:1,pilots});
    // Only the preferred sample count survives a reload. The real roster
    // and its recent activity stay separate from all temporary demo edits.
    const previewKey = key+':preview-size';
    const sampleEdits = new Map();
    let returnClass = null;
    function examples(full=false) {
        const names = [
            'Beatrice','Finnegan','Isabelle','Leonardo','Rosemary','Philippa','Nathaniel','Alexandra',
            'Oliver-James','Tatiana','Harrison','Christopher','Annabelle','Jayden-Lee','Madeline',
            'Nicholas','Scarlett','Anastasia','Zachariah','Lillian','Luciano','Benjamin','Theresa',
            'Arianna','Frederick','Penelope','Matthias','Kaimana','Clementine','Maxamiliius'
        ];
        // Keep the five featured balloons and their designs stable when names change.
        const original = {5:4,11:2,17:1,23:0,29:3};
        const otherPilots = {6:14,22:13}; // Only the top sample pilot has the rabbit.
        return names.map((name,i) => ({
            name,id:'example-'+i, points:(i+1)*2, pilot:original[i] ?? otherPilots[i] ?? (i*7+9)%16,
            style:original[i] ?? (i*5+7)%16, scarf:0,paint:i in original || i<13 ? 0 : 1+i%8
        })).filter((p,i) => full || i in original).map(p => sampleEdits.get(p.id) ?? p);
    }
    let pilots = examples(), demo = true, selected = 'example-17';
    let saved;
    try {
        saved = localStorage.getItem(key);
        if (saved !== null) {
            pilots = readClass(saved);
            demo = false;
            selected = null;
        }
    } catch {
        notice('Could not load this class. Import a saved copy from My class.',true);
    }
    if (demo) {
        try {
            if (sessionStorage.getItem(previewKey)==='30') pilots = examples(true);
        } catch { /* Preview still works without browser storage. */ }
    }
    function commit(next, real, change) {
        if (real) {
            if (returnClass) return false;
            try {
                if (localStorage.getItem(key) !== saved) {
                    notice('The class changed in another tab. Reload before saving.',true);
                    return false;
                }
                const value = cloud ? cloud.encode(next,saved,change) : serialise(next);
                localStorage.setItem(key,value);
                saved = value;
                cloud?.queued();
            } catch {
                notice('Could not save. Allow storage on this device and try again.',true);
                return false;
            }
        } else {
            for (const p of next) sampleEdits.set(p.id,p);
        }
        pilots = next;
        demo = !real;
        return true;
    }

    // Keep flight buttons mounted so the browser can animate moves between ranks.
    const flights = new Map();
    // The saved class always contains complete totals. The sky alone uses
    // intermediate scores while an award is counting up.
    const awards = new Map();
    const pointInterval = 35, countLimit = 6000; // Match the leaderboard timing in milliseconds.
    let awardFrame;
    function displayed(p) {
        const award = awards.get(p.id);
        return award && award.target===p.points ? {...p,points:award.value} : p;
    }
    function position() {
        const sky = $('sky');
        const slots = skyLayout(sky.clientWidth, sky.clientHeight, pilots.map(displayed));
        slots.forEach(({x,y,size,labelLeft,labelRight},i) => {
            const node = flights.get(pilots[i].id);
            if (!node) return;
            Object.assign(node.style,{left:x+'px',top:y+'px',width:size+'px'});
            node.style.setProperty('--tag-left',labelLeft+'cqw');
            node.style.setProperty('--tag-right',labelRight+'cqw');
        });
        // Keep the buttons under the same finger for consecutive +5 taps.
        if (pad.open && !awards.has(activeId)) placePad(true);
    }
    function stars() {
        const ring = element('div','sparkles');
        for (let i=0;i<18;i++) {
            const star = element('i','');
            const angle = i*Math.PI/9;
            const r = 1+.12*Math.sin(i*8);
            Object.assign(star.style,{
                left:46+Math.cos(angle)*46*r+'%',top:65+Math.sin(angle)*24*r+'%',
                width:(i%3===0 ? 10:6)+'%',animationDelay:-i*.73+'s'
            });
            ring.append(star);
        }
        return ring;
    }
    // Tied scores share a place. The layout still gives each balloon its own slot.
    function placeOf(pilot,entries=pilots) {
        return 1 + entries.filter(other => other.points > pilot.points).length;
    }
    function ordinal(place) {
        const lastTwo = place % 100;
        if (lastTwo >= 11 && lastTwo <= 13) return place+'th';
        return place+({1:'st',2:'nd',3:'rd'}[place % 10] || 'th');
    }
    function showPlace(container,place) {
        let badge = container.querySelector('.place');
        if (!badge) {
            badge = element('i','place');
            badge.setAttribute('role','img');
            container.prepend(badge);
        }
        if (badge.dataset.rank === String(place)) return;
        badge.dataset.rank = place;
        badge.textContent = container.classList.contains('tag') ? ordinal(place) : place;
        badge.setAttribute('aria-label','Place '+place);
    }
    let standings = new Map();
    function rankSound(before,after) {
        if (after<before) cue(after===1 ? 'first' : 'rise');
        if (after>before) cue('fall');
    }
    function render(launched, gain=0, scored=false) {
        for (const [id,award] of awards) {
            if (!pilots.some(p => p.id===id && p.points===award.target)) stopCount(id);
        }
        const next = new Map();
        const entries = pilots.map(displayed);
        const highest = Math.max(0,...entries.map(p => p.points));
        const first = entries.find(p => p.points === highest);
        const tied = entries.filter(p => p.points === highest).length > 1;
        $('roster').setAttribute('aria-label','My class · '+(demo ? 'Preview ' : '')+pilots.length);
        $('empty').hidden = !!pilots.length;
        $('create').hidden = !!returnClass || !pilots.length || pilots.length >= limit;
        for (const [id,node] of flights) {
            if (!pilots.some(p => p.id === id)) {
                flights.delete(id);
                node.remove();
            }
        }
        entries.forEach((p,i) => {
            let node = flights.get(p.id);
            if (!node) {
                node = button('flight','',() => profile(p.id));
                node.setAttribute('aria-haspopup','dialog');
                node.setAttribute('aria-controls','profile');
                node.setAttribute('aria-expanded','false');
                node.style.setProperty('--period', 3.6+(i*17%19)/9+'s');
                node.style.setProperty('--offset', -i*1.71+'s');
                flights.set(p.id,node);
                $('sky').append(node);
            }
            node.classList.toggle('arriving',launched===p.id);
            node.classList.toggle('starred',selected===p.id);
            const topScore = highest > 0 && p.points === highest;
            node.classList.toggle('leader',topScore && p === first);
            node.classList.toggle('joint',topScore && p !== first);
            const place = placeOf(p,entries);
            next.set(p.id,place);
            const standing = topScore ? (tied ? 'Joint first place' : 'First place') : 'Place '+place;
            node.setAttribute('aria-label',standing+'. '+p.name+', '+p.points+' points. Open pilot');
            const appearance = JSON.stringify([p.name,p.style,p.paint,p.pilot,p.scarf,p.design]);
            if (node.dataset.appearance !== appearance) {
                node.dataset.appearance = appearance;
                node.replaceChildren(Balloons.rig(p));
            } else if (node.querySelector('.tag b').textContent!==String(p.points)) {
                Balloons.label(node.querySelector('.tag'),p);
            }
            showPlace(node.querySelector('.tag'),place);
            const crown = node.querySelector('.crown');
            if (topScore && !crown) node.querySelector('.tag').append($('crown').content.cloneNode(true));
            if (!topScore) crown?.remove();
            const sparkles = node.querySelector('.sparkles');
            if (selected!==p.id) sparkles?.remove();
            if (selected===p.id) {
                if (!sparkles) node.firstChild.append(stars());
                if (gain>0) {
                    const award = element('span','award','+'+gain);
                    node.append(award);
                    setTimeout(() => award.remove(),1900);
                }
            }
        });
        if (pad.open) showPlace(pad.querySelector('.pilot-info'),next.get(activeId));
        position();
        // Compare settled places so a series of quick taps triggers one cheer.
        if (scored) {
            // Only the student whose score changed gets a movement sound.
            // One flight can move many classmates out of their previous places.
            rankSound(standings.get(selected),next.get(selected));
            next.forEach((place,id) => {
                if (!awards.has(id) && place < standings.get(id)) {
                    window.Pilots?.celebrate(flights.get(id).querySelector('canvas.pilot'));
                }
            });
        }
        standings = next;
    }
    // Commit every tap immediately. Debounce only the flight to the new rank
    // so the controls stay under the same finger during a sequence of taps.
    const pad = $('profile');
    const adjusters = [...pad.querySelectorAll('[data-delta]')];
    const customPoints = $('customPoints');
    const numberPad = $('numberPad');
    let activeId, settleTimer;

    function placePad(glide=false) {
        const balloon = flights.get(activeId);
        if (!balloon) return;
        const w = pad.offsetWidth, h = pad.offsetHeight;
        // Use the destination slots so the pad and the balloon land together.
        const slot = el => ({
            x:parseFloat(el.style.left), y:parseFloat(el.style.top), size:parseFloat(el.style.width)
        });
        const {x,y,size} = slot(balloon);
        const tagLeft = size*parseFloat(balloon.style.getPropertyValue('--tag-left'))/100;
        const tagRight = size*parseFloat(balloon.style.getPropertyValue('--tag-right'))/100;
        const clamp = (n,max) => Math.max(7,Math.min(max-7,n));
        // Prefer the nearest free space. In a full class keep the selected
        // balloon and its tag clear even if a neighbour must be covered.
        const boxes = [...flights.values()].map(el => {
            const b = slot(el);
            return {l:b.x-b.size/2,r:b.x+b.size/2,t:b.y-b.size*.81,b:b.y+b.size*.81,
                priority:el===balloon ? 20 : 1};
        });
        for (const hud of document.querySelectorAll('.hud')) {
            const {left,right,top,bottom} = hud.getBoundingClientRect();
            boxes.push({l:left,r:right,t:top,b:bottom,priority:10});
        }
        const options = [
            [x+tagRight+10,y-h/2], [x-tagLeft-10-w,y-h/2],
            [x-w/2,y+size*.81+10], [x-w/2,y-size*.81-h-10]
        ].map(([px,py]) => {
            const left = clamp(px,innerWidth-w), top = clamp(py,innerHeight-h);
            let cost = Math.abs(left-px)+Math.abs(top-py);
            for (const box of boxes) {
                const dx = Math.min(box.r,left+w)-Math.max(box.l,left);
                const dy = Math.min(box.b,top+h)-Math.max(box.t,top);
                if (dx>0 && dy>0) cost += dx*dy*box.priority;
            }
            return {left,top,cost};
        });
        const best = options.sort((a,b) => a.cost-b.cost)[0];
        pad.classList.toggle('gliding',glide);
        pad.style.left = best.left+'px';
        pad.style.top = best.top+'px';
    }
    function updatePad(p) {
        $('score').value = displayed(p).points;
        for (const btn of adjusters) btn.disabled = Number(btn.dataset.delta)<0 ? p.points<=0 : p.points>=maxPoints;
        const full = p.points>=maxPoints;
        $('addPoints').disabled = $('numToggle').disabled = customPoints.disabled = full;
        customPoints.placeholder = full ? 'Max score' : 'Custom';
        if (full) showNumbers(false);
        pointError('');
    }
    function settle() {
        if (!settleTimer) return;
        clearTimeout(settleTimer);
        settleTimer = null;
        render(null,0,true);
    }
    function dismiss(restoreFocus=false) {
        if (!pad.open) return;
        const balloon = flights.get(activeId);
        balloon?.setAttribute('aria-expanded','false');
        activeId = null;
        pad.close();
        settle();
        if (restoreFocus) balloon?.focus({preventScroll:true});
    }
    function profile(id) {
        if (pad.open && id===activeId) {
            cue('close');
            return dismiss(true);
        }
        dismiss();
        const current = pilots.find(p => p.id===id);
        if (!current) return;
        cue('open');
        activeId = id;
        customPoints.value = '';
        showNumbers(false);
        flights.get(id).setAttribute('aria-expanded','true');
        Balloons.fitName($('profileTitle'),current.name);
        showPlace(pad.querySelector('.pilot-info'),standings.get(id));
        updatePad(current);
        pad.show();
        placePad();
    }
    $('dismiss').onclick = () => dismiss(true);
    $('edit').onclick = () => {
        const current = pilots.find(p => p.id===activeId);
        dismiss();
        studio(current);
    };
    document.addEventListener('click',e => {
        if (pad.open && !pad.contains(e.target) && !e.target.closest('.flight')) {
            if (!e.target.closest('button')) cue('close');
            dismiss();
        }
    },true);
    document.addEventListener('keydown',e => {
        if (pad.open && e.key==='Escape') {
            e.preventDefault();
            cue('close');
            dismiss(true);
        }
    });

    // A tap persists one complete change. Custom awards and both +5 buttons
    // count towards that total, even when tapped again during a previous count.
    function adjustPoints(current,delta,source) {
        const points = Math.min(maxPoints,Math.max(0,current.points+delta));
        const next = {...current,points};
        if (points===current.points) return;
        if (!commit(pilots.map(p => p===current ? next : p),!demo,
            {kind:'score',id:current.id,delta:points-current.points})) return;
        clearTimeout(settleTimer);
        settleTimer = null;
        selected = next.id;
        if (source==='class') $('classroom').close();
        if (source==='custom') {
            dismiss();
            // Closing a dialog can restore focus to its opener. Keep the gold
            // award highlight without a keyboard ring around the whole flight.
            flights.get(selected).blur();
        }
        if (!still.checked && (delta===5 || source==='custom')) {
            startCount(current,next);
            if (source==='pad') updatePad(next);
            return;
        }
        stopCount(next.id);
        const gain = points-current.points;
        scoreSound(gain);
        if (source!=='pad') {
            render(null,source==='class' ? gain : 0,true);
            return;
        }
        updatePad(next);
        const balloon = flights.get(activeId);
        Balloons.label(balloon.querySelector('.tag'),next);
        balloon.setAttribute('aria-label','Place '+standings.get(activeId)+'. '+next.name+', '+points+' points. Open pilot');
        const previous = $('sky').querySelector('.starred');
        if (previous!==balloon) {
            previous?.classList.remove('starred');
            previous?.querySelector('.sparkles')?.remove();
            balloon.classList.add('starred');
            balloon.firstChild.append(stars());
        }
        settleTimer = setTimeout(settle,800);
    }
    for (const btn of adjusters) btn.onclick = () => {
        const current = pilots.find(p => p.id===activeId);
        adjustPoints(current,Number(btn.dataset.delta),'pad');
    };

    function showNumbers(show) {
        numberPad.hidden = !show;
        $('numToggle').setAttribute('aria-expanded',String(show));
        customPoints.inputMode = show ? 'none' : 'numeric';
        if (pad.open) placePad();
    }
    function pointError(message) {
        const error = $('pointError');
        if (error.hidden && !message) return;
        error.textContent = message;
        error.hidden = !message;
        customPoints.setAttribute('aria-invalid',String(!!message));
        if (pad.open) placePad();
    }
    $('numToggle').onclick = () => {
        showNumbers(numberPad.hidden);
        cue(numberPad.hidden ? 'close' : 'open');
    };
    customPoints.oninput = () => pointError('');
    for (const key of '123456789C0⌫') {
        const digit = button('',key,() => {
            pointError('');
            if (key==='C') customPoints.value = '';
            else if (key==='⌫') customPoints.value = customPoints.value.slice(0,-1);
            else customPoints.value += key;
        });
        if (key==='C') digit.setAttribute('aria-label','Clear amount');
        if (key==='⌫') digit.setAttribute('aria-label','Backspace');
        numberPad.append(digit);
    }
    $('pointForm').onsubmit = event => {
        event.preventDefault();
        const current = pilots.find(p => p.id===activeId);
        if (!current) return;
        const raw = customPoints.value.trim();
        const amount = Number(raw);
        const remaining = maxPoints-current.points;
        if (!/^\d+$/.test(raw) || amount<1 || amount>remaining) {
            pointError('Enter a whole number from 1 to '+remaining+'.');
            cue('alert');
            return;
        }
        adjustPoints(current,amount,'custom');
    };

    function startCount(current,next) {
        const from = displayed(current).points;
        const {id,points} = next;
        // Follow the leaderboard's timing, restarting from the visible value
        // if another award arrives before this student's count has finished.
        const prior = awards.get(id);
        const amount = (prior?.amount ?? 0) + points-current.points;
        awards.set(id,{
            from, value:from, target:points, place:prior?.place ?? standings.get(id),
            start:performance.now(), duration:Math.min(countLimit,Math.max(700,(points-from)*pointInterval)),
            lastTick:0, amount
        });
        const balloon = flights.get(id);
        balloon.classList.add('counting');
        const tag = balloon.querySelector('.tag');
        tag.dataset.award = '+'+amount;
        tag.style.setProperty('--progress',0);
        cue('tap');
        render();
        if (!awardFrame) awardFrame = requestAnimationFrame(advanceAwards);
    }

    function stopCount(id) {
        if (!awards.delete(id)) return;
        const balloon = flights.get(id);
        balloon.classList.remove('counting');
        const tag = balloon.querySelector('.tag');
        delete tag.dataset.award;
        tag.style.removeProperty('--progress');
    }
    function advanceAwards(now) {
        awardFrame = null;
        const completed = [];
        let reorder = false;
        for (const [id,award] of awards) {
            const p = pilots.find(student => student.id===id);
            if (!p || p.points!==award.target) {
                stopCount(id);
                continue;
            }
            const elapsed = Math.max(0,now-award.start);
            const total = award.target-award.from;
            const old = award.value;
            let value = award.from+Math.floor(total*Math.min(1,elapsed/award.duration));
            // On a busy display keep ordinary awards to one step per frame.
            // Very large awards catch up in batches within the six-second limit.
            if (still.checked || elapsed>=countLimit) value = award.target;
            else if (total*pointInterval<=countLimit) value = Math.min(old+1,value);
            if (old===value) continue;
            const progress = (value-award.from)/total;
            const tag = flights.get(id).querySelector('.tag');
            tag.style.setProperty('--progress',progress);
            award.value = value;
            Balloons.label(tag,displayed(p));
            if (activeId===id) $('score').value = value;
            if (id===selected && progress<1 && now-award.lastTick>=45) {
                SkyAmbience.effect('count',progress);
                award.lastTick = now;
            }
            // Only recompute the formation when a balloon meets or passes another.
            reorder ||= pilots.some(other => {
                if (other.id===id) return false;
                const score = displayed(other).points;
                return old<=score && score<=value;
            });
            if (progress===1) {
                stopCount(id);
                completed.push({id,award});
            }
        }
        if (reorder || completed.length) render();
        for (const {id,award} of completed) {
            const place = standings.get(id);
            if (id===selected) {
                scoreSound(award.amount);
                rankSound(award.place,place);
            }
            if (place<award.place) window.Pilots?.celebrate(flights.get(id).querySelector('canvas.pilot'));
        }
        if (awards.size) awardFrame = requestAnimationFrame(advanceAwards);
    }

    for (const tool of document.querySelectorAll('.hud button')) {
        let tooltip;
        tool.addEventListener('click',() => {
            tool.classList.add('tapped');
            clearTimeout(tooltip);
            tooltip = setTimeout(() => tool.classList.remove('tapped'),1350);
        });
    }

    // The studio works on a draft only. Closing the dialog discards it.
    const random = n => Math.floor(Math.random()*n);
    let draft, editing, tab, custom;
    const history = [];
    const builder = BalloonDesigner.controls(design => changeLook({design}));
    function updateName() {
        draft.name = cleanName($('pilotName').value);
        Balloons.label($('model').querySelector('.tag'),draft);
    }
    function changeLook(patch,nextTab=tab) {
        if (Object.keys(patch).every(k => patch[k]===draft[k])) return;
        history.push({draft,tab,custom});
        if (history.length>60) history.shift();
        draft = {...draft,...patch};
        if (draft.design) custom = draft.design;
        if (nextTab!==tab) pickTab(nextTab);
        else refreshOptions();
    }
    $('undoLook').onclick = () => {
        if (!history.length) return;
        ({draft,tab,custom} = history.pop());
        draft.name = cleanName($('pilotName').value);
        pickTab(tab);
    };
    function studio(original) {
        if (!original && !demo && pilots.length>=limit) return;
        history.length = 0;
        builder.reset();
        draft = original ? {...original} : {id:uid(),name:'',style:random(16),pilot:random(16),paint:0,scarf:0,points:0,design:BalloonDesigner.surprise()};
        custom = draft.design || Canopies.defaults;
        $('model').replaceChildren();
        editing = !!original;
        $('pilotName').value = draft.name;
        $('studioTitle').textContent = editing ? 'Edit your balloon' : 'Create your balloon';
        $('launch').querySelector('span').textContent = editing?'Save':'Launch';
        $('creatorHint').textContent = demo ? (editing ? 'You’re editing a sample pilot.' : 'Your first launch replaces the demo balloons.')
            : cloud ? 'Shared with your World class.' : 'Saved on this browser.';
        $('creatorHint').classList.remove('invalid');
        pickTab('pilot');
        $('studio').showModal();
        $('studio').scrollTop = 0;
    }
    function refreshOptions() {
        $('undoLook').disabled = !history.length;
        if (tab==='build') {
            builder.show(draft.design);
        } else {
            const field = tab==='pilot' ? 'scarf':'paint';
            const active = tab==='pilot' || !draft.design;
            const options = $('choices').children;
            const palette = $('colours').children;
            for (let i=0;i<options.length;i++) options[i].setAttribute('aria-pressed',String(active && i===draft[tab]));
            for (let i=0;i<palette.length;i++) palette[i].setAttribute('aria-pressed',String(active && i===draft[field]));
        }
        // Changing fabrics should not restart the pilot's idle animation.
        const model = $('model');
        const pilot = draft.pilot+'-'+draft.scarf;
        if (!model.firstChild || model.dataset.pilot!==pilot) {
            model.replaceChildren(Balloons.rig(draft,false));
            model.dataset.pilot = pilot;
        } else {
            model.querySelector('canvas.style').replaceWith(Balloons.canopy(draft));
        }
    }
    function pickTab(next) {
        tab = next;
        const pilot = tab==='pilot';
        for (const name of ['pilot','build','style']) $(name+'Tab').setAttribute('aria-pressed',String(tab===name));
        $('standard').hidden = tab==='build';
        $('builder').hidden = tab!=='build';
        if (tab==='build') return refreshOptions();
        $('paintLabel').textContent = pilot ? 'Scarf colour' : 'Balloon colour';
        $('choices').setAttribute('aria-label',pilot?'Choose a pilot':'Choose a balloon');
        $('choices').replaceChildren(...(pilot ? Balloons.pilots : Balloons.styles).map((label,i) => {
            const btn = button('','',() => changeLook(pilot ? {pilot:i} : {style:i,design:undefined}));
            btn.title = label;
            btn.setAttribute('aria-label',label);
            btn.append(Balloons.sprite(tab,i));
            return btn;
        }));
        refreshOptions();
    }
    Balloons.colours.forEach((label,i) => {
        const btn = button('','',() => changeLook(tab==='pilot' ? {scarf:i} : {paint:i,design:undefined}));
        btn.title = label;
        btn.setAttribute('aria-label',label);
        btn.style.setProperty('--paint',Balloons.swatches[i]);
        $('colours').append(btn);
    });
    $('pilotTab').onclick = () => pickTab('pilot');
    $('buildTab').onclick = () => draft.design ? pickTab('build') : changeLook({design:custom},'build');
    $('styleTab').onclick = () => pickTab('style');
    $('pilotName').oninput = () => {updateName(); cue('key');};
    $('typed').oninput = () => cue('key');
    $('shuffle').onclick = () => {
        if (tab==='build') changeLook({design:BalloonDesigner.surprise()});
        else if (tab==='style') changeLook({style:random(16),paint:random(Balloons.colours.length),design:undefined});
        else changeLook({pilot:random(16),scarf:random(Balloons.colours.length)});
    };
    $('create').onclick = $('firstPilot').onclick = () => studio();
    $('launch').onclick = () => {
        updateName();
        const list = demo && !editing ? [] : pilots;
        const taken = list.some(p => p.id !== draft.id && p.name.toLowerCase() === draft.name.toLowerCase());
        if (!draft.name || taken) {
            cue('alert');
            $('creatorHint').textContent = taken ? 'Name taken. Add an initial or choose a nickname.' : 'Enter a name to launch.';
            $('creatorHint').classList.add('invalid');
            $('pilotName').focus();
            return;
        }
        if (!editing && list.length>=limit) return notice('This class is full.',true);
        if (editing) draft.points = list.find(p => p.id===draft.id).points;
        const updated = editing ? list.map(p => p.id===draft.id ? draft : p) : [...list,draft];
        if (!commit(updated,!demo || !editing,{kind:editing?'edit':'create',id:draft.id,pilot:draft})) return;
        selected = draft.id;
        $('studio').close();
        render(editing ? null : draft.id);
        cue(editing ? 'save' : 'launch');
    };
    $('keyboard').onclick = () => {
        $('typed').value = $('pilotName').value;
        $('keys').showModal();
    };
    function type(letter) {
        const field = $('typed');
        if (field.value.length >= 16) return;
        const upper = !field.value || /[ '-]$/.test(field.value);
        field.value += upper ? letter : letter.toLowerCase();
    }
    for (const row of ['QWERTYUIOP','ASDFGHJKL',"ZXCVBNM-'"]) {
        const line = element('div','');
        for (const key of row) line.append(button('soft',key,() => type(key)));
        $('keypad').append(line);
    }
    const erase = button('soft','⌫',() => $('typed').value = Array.from($('typed').value).slice(0,-1).join(''));
    erase.setAttribute('aria-label','Backspace');
    $('keypad').lastChild.append(erase);
    $('clearTyped').onclick = () => $('typed').value = '';
    $('space').onclick = () => type(' ');
    $('done').onclick = () => {
        $('pilotName').value = $('typed').value;
        $('keys').close();
        updateName();
    };
    $('typed').onkeydown = e => { if (e.key==='Enter') $('done').click(); };

    function classroom() {
        $('storageNote').textContent = returnClass
            ? 'Previewing '+pilots.length+' sample pilots. Your saved class and points are unchanged.'
            : demo
                ? 'Showing '+pilots.length+' sample pilots. Launch a balloon to start your own class.'
                : pilots.length+' of '+limit+' pilots. '+(cloud ? '' : 'Saved on this browser only. ')+'Preview 30 uses sample pilots.';
        $('previewSize').textContent = demo && pilots.length===30 ? 'Preview 5' : 'Preview 30';
        $('start').hidden = !demo;
        $('start').textContent = returnClass ? 'Return to my class' : 'Start my class';
        $('tools').hidden = !!returnClass;
        $('clearClass').hidden = $('reset').hidden = $('backup').hidden = demo || pilots.length===0;
        $('add').hidden = !!returnClass || (!demo && pilots.length>=limit);
        $('list').hidden = !pilots.length;
        $('list').replaceChildren(...[...pilots].sort((a,b) => b.points-a.points).map(p => {
            const row = element('li','');
            const open = button('student','',() => {
                $('classroom').close();
                profile(p.id);
            });
            showPlace(open,placeOf(p));
            const name = element('div','');
            Balloons.fitName(name,p.name);
            open.append(Balloons.sprite('pilot',p.pilot,p.scarf),name,element('b','',p.points));
            row.append(open);
            for (const delta of [1,5]) {
                const add = button('soft','+'+delta,() => {
                    adjustPoints(p,delta,'class');
                });
                add.disabled = p.points>=maxPoints;
                add.setAttribute('aria-label','Give '+p.name+' '+delta+' points');
                row.append(add);
            }
            if (!demo) {
                const remove = button('remove','',() => ask('Remove '+p.name+'?', 'This removes the balloon and its points from this class.', 'Remove', () => {
                    if (!commit(pilots.filter(entry => entry.id!==p.id),true,{kind:'remove',id:p.id})) return;
                    cue('close');
                    classroom();
                    render();
                }));
                remove.setAttribute('aria-label','Remove '+p.name);
                remove.innerHTML = icon('trash');
                row.append(remove);
            }
            return row;
        }));
        if (!$('classroom').open) $('classroom').showModal();
    }
    $('roster').onclick = classroom;
    $('add').onclick = () => { $('classroom').close(); studio(); };
    $('previewSize').onclick = () => {
        const full = !demo || pilots.length!==30;
        if (!demo) {
            returnClass = {pilots,selected};
            demo = true;
            selected = 'example-17';
        }
        pilots = examples(full);
        if (!returnClass) {
            try {
                sessionStorage.setItem(previewKey,String(pilots.length));
            } catch { /* The in-memory preview does not need storage. */ }
        }
        $('classroom').close();
        render();
        notice('Previewing '+pilots.length+' sample pilots'+(returnClass ? ' · Return via My class' : ''));
    };
    $('start').onclick = () => {
        if (returnClass) {
            ({pilots,selected} = returnClass);
            returnClass = null;
            demo = false;
            $('classroom').close();
            render();
            cue('open');
            notice('Back to my class');
            return;
        }
        if (!commit([],true,{kind:'replace',pilots:[]})) return;
        cue('open');
        selected = null;
        $('classroom').close();
        render();
        studio();
    };
    $('reset').onclick = () => ask('Reset all points?', 'Everyone keeps their pilot and balloon. All scores return to zero.', 'Reset points', () => {
        if (!commit(pilots.map(p => ({...p,points:0})),true,{kind:'reset'})) return;
        cue('undo');
        selected = null;
        $('classroom').close();
        render();
    });
    $('clearClass').onclick = () => ask('Delete all balloons?',
        'This removes all '+pilots.length+' balloons, names, designs and points from '+
        (cloud ? 'the shared World class on every device.' : 'this browser.')+
        ' Export a copy first if you want to keep them.', 'Delete all', () => {
            if (!commit([],true,{kind:'replace',pilots:[]})) return;
            selected = null;
            $('classroom').close();
            render();
            cue('close');
        },true);
    function downloadClass(json,name) {
        const link = document.createElement('a');
        link.download = name+'-'+new Date().toISOString().slice(0,10)+'.json';
        link.href = URL.createObjectURL(new Blob([json],{type:'application/json'}));
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href),10000);
    }
    $('backup').onclick = () => downloadClass(serialise(pilots),'sky-rally');
    $('priorBackup').onclick = () => downloadClass(cloud.backup(),'world-previous');
    $('retrySync').onclick = () => cloud.connect();
    $('restore').onclick = () => $('classFile').click();
    $('classFile').onchange = async e => {
        const file = e.target.files[0];
        e.target.value = '';
        if (!file) return;
        try {
            if (file.size > 100000) throw Error();
            const imported = readClass(await file.text());
            if (!imported.length) throw Error();
            ask('Import class?', 'Replace this '+(demo?'demo':'class')+' with '+imported.length+' saved pilots and their scores?', 'Import', () => {
                if (!commit(imported,true,{kind:'replace',pilots:imported})) return;
                cue('save');
                selected = null;
                $('classroom').close();
                render();
            });
        } catch {
            cue('alert');
            notice('Choose a valid Sky Rally class export.',true);
        }
    };

    // Sound effects can be used independently of the continuous ambience.
    let track = 'music', playing = false, audioRequest = 0;
    const prefs = key+':settings';
    const still = $('still');
    const effectsOn = $('effectsOn');
    const effectsVolume = $('effectsVolume');
    still.checked = matchMedia('(prefers-reduced-motion: reduce)').matches;
    try {
        const settings = JSON.parse(localStorage.getItem(prefs));
        if (settings) {
            if (['music','breeze','rain'].includes(settings.track)) track = settings.track;
            $('volume').value = settings.volume;
            effectsOn.checked = settings.effectsOn ?? true;
            effectsVolume.value = settings.effectsVolume ?? effectsVolume.value;
            still.checked = settings.still;
        }
    } catch {}
    const volume = () => Number($('volume').value)/100;
    function updatePrefs() {
        document.documentElement.classList.toggle('still',still.checked);
        SkyAmbience.setEffects(effectsOn.checked ? Number(effectsVolume.value)/100 : 0);
        effectsVolume.disabled = !effectsOn.checked;
        $('effectsLevel').value = effectsOn.checked ? effectsVolume.value+'%' : 'Off';
        $('musicLevel').value = $('volume').value+'%';
        try {
            localStorage.setItem(prefs,JSON.stringify({
                track,volume:$('volume').value,still:still.checked,
                effectsOn:effectsOn.checked,effectsVolume:effectsVolume.value
            }));
        } catch {}
    }
    function soundUI() {
        $('sound').setAttribute('aria-pressed',String(playing));
        $('sound').setAttribute('aria-label',playing?'Pause ambience':'Play ambience');
        $('sound').querySelector('i').innerHTML = icon(playing?'pause':'music');
        $('toggleAudio').textContent = playing?'Pause ambience':'Play ambience';
        for (const btn of $('tracks').children) btn.setAttribute('aria-pressed',String(btn.dataset.track===track));
    }
    async function play(on) {
        const request = ++audioRequest;
        if (!on) {
            SkyAmbience.pause();
            playing = false;
        } else {
            const result = await SkyAmbience.play(track,volume());
            if (audioRequest!==request) return;
            playing = result;
            if (!playing) notice('Sound is unavailable. Check browser audio permissions.',true);
        }
        soundUI();
    }
    $('sound').onclick = $('toggleAudio').onclick = () => play(!playing);
    $('audioOptions').onclick = () => $('ambience').showModal();
    for (const btn of $('tracks').children) btn.onclick = () => {
        track = btn.dataset.track;
        updatePrefs();
        play(true);
    };
    $('volume').oninput = () => {
        SkyAmbience.setVolume(volume());
        updatePrefs();
    };
    effectsOn.onchange = () => {
        updatePrefs();
        if (effectsOn.checked) cue('plus');
    };
    effectsVolume.oninput = updatePrefs;
    effectsVolume.onchange = () => cue('plus');
    still.onchange = () => {updatePrefs(); cue('tap');};
    window.addEventListener('pagehide',() => {
        audioRequest++;
        playing = false;
        SkyAmbience.shutdown();
        soundUI();
    });
    $('fullscreen').hidden = !document.fullscreenEnabled;
    $('fullscreen').onclick = async () => {
        try {
            if (document.fullscreenElement) await document.exitFullscreen();
            else await document.documentElement.requestFullscreen();
        } catch {
            notice('Full screen is unavailable in this browser.',true);
        }
    };
    document.addEventListener('fullscreenchange',() => {
        const full = !!document.fullscreenElement;
        const label = full ? 'Exit full screen':'Enter full screen';
        $('fullscreen').setAttribute('aria-label',label);
        $('fullscreen').innerHTML = icon(full?'shrink':'expand');
    });
    // Acknowledgements update the stored revision without restarting animations
    // or closing controls. Live changes also reach a class behind Preview 30.
    function receiveClass(value) {
        const incoming = readClass(value);
        saved = value;
        if (returnClass) {
            returnClass.pilots = incoming;
            if (!incoming.some(p => p.id===returnClass.selected)) returnClass.selected = null;
            return;
        }
        if (!demo && serialise(incoming)===serialise(pilots)) return;
        if ($('confirm').open) {
            $('confirm').close();
            notice('The class changed on another device. Check it before trying again.',true);
        }
        if ($('studio').open && editing && (demo || !incoming.some(p => p.id===draft.id))) {
            $('keys').close();
            $('studio').close();
        }
        clearTimeout(settleTimer);
        settleTimer = null;
        const current = incoming.find(p => p.id===activeId);
        if (pad.open && !current) dismiss();
        const changed = !demo && pilots.length===incoming.length ?
            incoming.filter((p,i) => p.id!==pilots[i].id || p.points!==pilots[i].points) : [];
        const award = changed.length===1 && changed[0];
        const previous = award && pilots.find(p => p.id===award.id);
        pilots = incoming;
        demo = false;
        if (!pilots.some(p => p.id===selected)) selected = null;
        if (previous && award.points>previous.points && !still.checked) {
            selected = award.id;
            startCount(previous,award);
        } else render();
        if (pad.open) {
            Balloons.fitName($('profileTitle'),current.name);
            updatePad(current);
        }
        if ($('classroom').open) classroom();
    }
    function syncStatus(state,hasBackup) {
        const messages = {
            connecting:'Connecting to World…', saving:'Saving changes…', synced:'World class synced',
            offline:'Offline. Changes are saved here until you reconnect.',
            denied:'Sync blocked. Changes are saved on this device.',
            conflict:'World changed elsewhere. Your previous copy is available to export.',
            invalid:'Unable to read the shared class. Sync paused.'
        };
        $('syncRow').hidden = false;
        $('syncRow').dataset.sync = $('roster').dataset.sync = state;
        $('syncNote').textContent = messages[state];
        $('priorBackup').hidden = !hasBackup;
        $('retrySync').hidden = !['offline','denied','invalid'].includes(state);
        if (state==='conflict') notice(messages[state],true);
    }
    const cloud = window.WorldSync?.create({key,readClass,uid,maxPoints,receive:receiveClass,status:syncStatus});
    updatePrefs();
    soundUI();
    $('create').disabled = $('roster').disabled = true;
    Balloons.ready.then(() => {
        render();
        new ResizeObserver(position).observe($('sky'));
        $('create').disabled = $('roster').disabled = false;
        cloud?.connect();
    }).catch(error => {
        console.error(error);
        $('error').textContent = 'The balloons could not load. Check the world folder and reload.';
        $('error').hidden = false;
    });
})();
