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
    function ask(title, message, action, accept) {
        $('promptTitle').textContent = title;
        $('promptMessage').textContent = message;
        $('proceed').textContent = action;
        $('proceed').onclick = () => {
            $('confirm').close();
            accept();
        };
        $('confirm').showModal();
    }

    const limit = 36;
    const key = 'timetable-hub:sky-rally:' + location.pathname + ':v1';
    const cleanName = name => name.trim().replace(/\s+/g,' ');
    const uid = () => crypto.randomUUID?.() ?? Date.now().toString(36)+Math.random().toString(36).slice(2);
    function readClass(json) {
        const data = JSON.parse(json);
        if (data.version !== 1 || !Array.isArray(data.pilots) || data.pilots.length > limit) throw Error();
        const valid = (num,max) => Number.isInteger(num) && num >= 0 && num <= max;
        const seen = new Set();
        return data.pilots.map(({id,name,pilot,style,scarf,paint,points}) => {
            if (typeof id !== 'string' || !/^[\w-]{1,70}$/.test(id) || seen.has(id)
                || typeof name !== 'string' || !cleanName(name) || name.length > 16
                || !valid(pilot,15) || !valid(style,15) || !valid(scarf,8) || !valid(paint,8)
                || !valid(points,99999)) throw Error();
            seen.add(id);
            return {id,name:cleanName(name),pilot,style,scarf,paint,points};
        });
    }
    const serialise = pilots => JSON.stringify({version:1,pilots});
    function examples(full=false) {
        const names = 'Bea Finn Ivy Leo Ruby Pip Max Zara Ollie Tia Hugo Kit Isla Jay Maya Noah Skye Nova Ezra Lila Luca Remy Tess Ari Felix Una Milo Kai Cleo Sol'.split(' ');
        const original = { Pip:4,Kit:2,Nova:1,Ari:0,Sol:3 };
        return names.map((name,i) => ({
            name,id:'example-'+i, points:(i+1)*2, pilot:original[name] ?? (i*7+9)%16,
            style:original[name] ?? (i*5+7)%16, scarf:0,paint:name in original || i<13 ? 0 : 1+i%8
        })).filter(p => full || p.name in original);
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
    function commit(next, real = !demo) {
        if (real) {
            try {
                if (localStorage.getItem(key) !== saved) {
                    notice('The class changed in another tab. Reload before saving.',true);
                    return false;
                }
                const value = serialise(next);
                localStorage.setItem(key,value);
                saved = value;
            } catch {
                notice('Could not save. Allow storage on this device and try again.',true);
                return false;
            }
        }
        pilots = next;
        demo = !real;
        return true;
    }

    // Keep flight buttons mounted so the browser can animate moves between ranks.
    const flights = new Map();
    function position() {
        const sky = $('sky');
        const slots = skyLayout(sky.clientWidth, sky.clientHeight, pilots);
        slots.forEach(({x,y,size},i) => {
            const node = flights.get(pilots[i].id);
            if (!node) return;
            Object.assign(node.style,{left:x+'px',top:y+'px',width:size+'px'});
        });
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
    function render(launched, gain=0) {
        // The layout uses the same stable insertion order to break ties.
        const highest = Math.max(0,...pilots.map(p => p.points));
        const first = pilots.find(p => p.points === highest);
        const tied = pilots.filter(p => p.points === highest).length > 1;
        $('count').textContent = demo ? 'Demo' : pilots.length;
        $('empty').hidden = !!pilots.length;
        $('create').hidden = !pilots.length || pilots.length >= limit;
        for (const [id,node] of flights) {
            if (!pilots.some(p => p.id === id)) {
                flights.delete(id);
                node.remove();
            }
        }
        pilots.forEach((p,i) => {
            let node = flights.get(p.id);
            if (!node) {
                node = button('flight','',() => profile(p.id));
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
            const place = topScore ? (tied ? 'Joint first place. ' : 'First place. ') : '';
            node.setAttribute('aria-label',place+p.name+', '+p.points+' points. Open pilot');
            const appearance = JSON.stringify(p);
            if (node.dataset.appearance !== appearance) {
                node.dataset.appearance = appearance;
                node.replaceChildren(Balloons.rig(p));
            }
            const crown = node.querySelector('.crown');
            if (topScore && !crown) node.querySelector('.tag').append($('crown').content.cloneNode(true));
            if (!topScore) crown?.remove();
            node.querySelector('.sparkles')?.remove();
            if (selected===p.id) {
                node.firstChild.append(stars());
                if (gain>0) {
                    const award = element('span','award','+'+gain);
                    node.append(award);
                    setTimeout(() => award.remove(),1900);
                }
            }
        });
        position();
    }
    function profile(id) {
        const current = pilots.find(p => p.id===id);
        $('profileTitle').textContent = current.name;
        $('portrait').replaceChildren(Balloons.rig(current));
        $('score').value = current.points;
        $('edit').onclick = () => {
            $('profile').close();
            studio(current);
        };
        $('apply').onclick = () => {
            if (!$('score').reportValidity()) return;
            const points = $('score').valueAsNumber;
            if (!commit(pilots.map(p => p.id === id ? {...p,points} : p))) return;
            selected = id;
            $('profile').close();
            render(null,points-current.points);
            if (points>current.points) SkyAmbience.chime();
        };
        $('profile').showModal();
    }
    document.querySelectorAll('[data-delta]').forEach(btn => btn.onclick = () => {
        $('score').value = Math.min(99999,Math.max(0,Math.round(Number($('score').value)) + Number(btn.dataset.delta)));
    });

    // The studio works on a draft only. Closing the dialog discards it.
    const random = n => Math.floor(Math.random()*n);
    let draft, editing, tab;
    function preview() {
        draft.name = cleanName($('pilotName').value);
        $('model').replaceChildren(Balloons.rig(draft,false));
    }
    function studio(original) {
        if (!original && !demo && pilots.length>=limit) return;
        draft = original ? {...original} : {id:uid(),name:'',style:random(16),pilot:random(16),paint:0,scarf:0,points:0};
        editing = !!original;
        $('pilotName').value = draft.name;
        $('studioTitle').textContent = editing ? 'Edit your balloon' : 'Create your balloon';
        $('launch').querySelector('span').textContent = editing?'Save':'Launch';
        $('creatorHint').textContent = demo ? (editing ? 'You’re editing a sample pilot.' : 'Your first launch replaces the demo balloons.') : 'Saved on this browser.';
        $('creatorHint').classList.remove('invalid');
        pickTab('pilot');
        $('studio').showModal();
        $('studio').scrollTop = 0;
    }
    function refreshOptions() {
        const field = tab==='pilot' ? 'scarf':'paint';
        const options = $('choices').children;
        const palette = $('colours').children;
        for (let i=0;i<options.length;i++) options[i].setAttribute('aria-pressed',String(i===draft[tab]));
        for (let i=0;i<palette.length;i++) palette[i].setAttribute('aria-pressed',String(i===draft[field]));
        preview();
    }
    function pickTab(next) {
        tab = next;
        const pilot = tab==='pilot';
        $('pilotTab').setAttribute('aria-pressed',String(pilot));
        $('styleTab').setAttribute('aria-pressed',String(!pilot));
        $('paintLabel').textContent = pilot ? 'Scarf colour' : 'Balloon colour';
        $('choices').setAttribute('aria-label',pilot?'Choose a pilot':'Choose a balloon');
        $('choices').replaceChildren(...(pilot ? Balloons.pilots : Balloons.styles).map((label,i) => {
            const btn = button('','',() => { draft[tab] = i; refreshOptions(); });
            btn.title = label;
            btn.setAttribute('aria-label',label);
            btn.append(Balloons.sprite(tab,i));
            return btn;
        }));
        refreshOptions();
    }
    Balloons.colours.forEach((label,i) => {
        const btn = button('','',() => {
            draft[tab==='pilot'?'scarf':'paint'] = i;
            refreshOptions();
        });
        btn.title = label;
        btn.setAttribute('aria-label',label);
        btn.style.setProperty('--paint',i ? 'hsl('+Balloons.hues[i]+' 85% 53%)':'conic-gradient(#ff4771,#ffe14e,#4eda72,#34adff,#a252ee,#ff4771)');
        $('colours').append(btn);
    });
    $('pilotTab').onclick = () => pickTab('pilot');
    $('styleTab').onclick = () => pickTab('style');
    $('pilotName').oninput = preview;
    $('shuffle').onclick = () => {
        Object.assign(draft,{style:random(16),pilot:random(16),scarf:random(9),paint:random(9)});
        refreshOptions();
    };
    $('create').onclick = $('firstPilot').onclick = () => studio();
    $('launch').onclick = () => {
        preview();
        const list = demo && !editing ? [] : pilots;
        const taken = list.some(p => p.id !== draft.id && p.name.toLowerCase() === draft.name.toLowerCase());
        if (!draft.name || taken) {
            $('creatorHint').textContent = taken ? 'Name taken. Add an initial or choose a nickname.' : 'Enter a name to launch.';
            $('creatorHint').classList.add('invalid');
            $('pilotName').focus();
            return;
        }
        const updated = editing ? list.map(p => p.id===draft.id ? draft : p) : [...list,draft];
        if (!commit(updated,!demo || !editing)) return;
        selected = draft.id;
        $('studio').close();
        render(editing ? null : draft.id);
        SkyAmbience.chime();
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
        preview();
    };
    $('typed').onkeydown = e => { if (e.key==='Enter') $('done').click(); };

    function classroom() {
        $('storageNote').textContent = demo
            ? 'These are sample pilots. Launch a new balloon to start your own class on this browser.'
            : pilots.length+' of '+limit+' pilots. Saved on this browser only. Export a copy to move your class to another device.';
        $('demoActions').hidden = !demo;
        $('previewSize').textContent = pilots.length===30?'Preview 5':'Preview 30';
        $('reset').hidden = $('backup').hidden = demo || pilots.length===0;
        $('add').hidden = !demo && pilots.length>=limit;
        $('list').hidden = !pilots.length;
        $('list').replaceChildren(...[...pilots].sort((a,b) => b.points-a.points).map(p => {
            const row = element('li','');
            const open = button('student','',() => {
                $('classroom').close();
                profile(p.id);
            });
            open.append(Balloons.sprite('pilot',p.pilot,p.scarf),element('span','',p.name),element('b','',p.points));
            row.append(open);
            for (const delta of [1,5]) {
                const add = button('soft','+'+delta,() => {
                    const points = Math.min(99999,p.points+delta);
                    if (!commit(pilots.map(entry => entry.id===p.id ? {...p,points}:entry))) return;
                    selected = p.id;
                    $('classroom').close();
                    render(null,points-p.points);
                    SkyAmbience.chime();
                });
                add.setAttribute('aria-label','Give '+p.name+' '+delta+' points');
                row.append(add);
            }
            if (!demo) {
                const remove = button('remove','',() => ask('Remove '+p.name+'?', 'This removes the balloon and its points from this class.', 'Remove', () => {
                    if (!commit(pilots.filter(entry => entry.id!==p.id))) return;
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
        pilots = examples(pilots.length!==30);
        selected = 'example-17';
        $('classroom').close();
        render();
    };
    $('start').onclick = () => {
        if (!commit([],true)) return;
        selected = null;
        $('classroom').close();
        render();
        studio();
    };
    $('reset').onclick = () => ask('Reset all points?', 'Everyone keeps their pilot and balloon. All scores return to zero.', 'Reset points', () => {
        if (!commit(pilots.map(p => ({...p,points:0})))) return;
        selected = null;
        $('classroom').close();
        render();
    });
    $('backup').onclick = () => {
        const link = document.createElement('a');
        link.download = 'sky-rally-'+new Date().toISOString().slice(0,10)+'.json';
        link.href = URL.createObjectURL(new Blob([serialise(pilots)],{type:'application/json'}));
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href),10000);
    };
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
                if (!commit(imported,true)) return;
                selected = null;
                $('classroom').close();
                render();
            });
        } catch {
            notice('Choose a valid Sky Rally class export.',true);
        }
    };

    // Audio is started by a deliberate tap. Store preferences, never autoplay.
    let track = 'music', playing = false, audioRequest = 0;
    const prefs = key+':settings';
    const still = $('still');
    still.checked = matchMedia('(prefers-reduced-motion: reduce)').matches;
    try {
        const settings = JSON.parse(localStorage.getItem(prefs));
        if (settings) {
            if (['music','breeze','rain'].includes(settings.track)) track = settings.track;
            $('volume').value = settings.volume;
            still.checked = settings.still;
        }
    } catch {}
    const volume = () => Number($('volume').value)/100;
    function updatePrefs() {
        document.documentElement.classList.toggle('still',still.checked);
        try {
            localStorage.setItem(prefs,JSON.stringify({track,volume:$('volume').value,still:still.checked}));
        } catch {}
    }
    function soundUI() {
        $('sound').setAttribute('aria-pressed',String(playing));
        $('sound').setAttribute('aria-label',playing?'Pause ambience':'Play ambience');
        $('sound').querySelector('i').innerHTML = icon(playing?'pause':'music');
        $('toggleAudio').textContent = playing?'Pause':'Play';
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
    still.onchange = updatePrefs;
    window.addEventListener('pagehide',() => play(false));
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
        $('fullscreen').title = label;
        $('fullscreen').innerHTML = icon(full?'shrink':'expand');
    });
    updatePrefs();
    soundUI();
    $('create').disabled = $('roster').disabled = true;
    Balloons.ready.then(() => {
        render();
        new ResizeObserver(position).observe($('sky'));
        $('create').disabled = $('roster').disabled = false;
    }).catch(error => {
        console.error(error);
        $('error').textContent = 'The balloons could not load. Check the world folder and reload.';
        $('error').hidden = false;
    });
})();
