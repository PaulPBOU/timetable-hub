// A design is just six catalogue indices. Class backups never need to store images.
window.BalloonDesigner = (() => {
    'use strict';
    const {shapes, patterns, colours, trims} = Canopies;
    const catalogue = {shape:shapes, pattern:patterns, primary:colours, secondary:colours, logo:Emblems.names, trim:trims};
    function read(value) {
        const design = {};
        for (const [field,choices] of Object.entries(catalogue)) {
            const index = value?.[field];
            if (!Number.isInteger(index) || index<0 || index>=choices.length) throw Error('Invalid balloon '+field);
            design[field] = index;
        }
        return design;
    }

    // Leave close shades available for hand picking, but give shuffled fabrics contrast.
    const rgb = colours.map(c => c.hex.slice(1).match(/../g).map(n => parseInt(n,16)));
    function surprise() {
        const pick = choices => Math.floor(Math.random()*choices.length);
        const primary = pick(colours);
        const contrasting = rgb.map((_,i) => i).filter(i =>
            Math.hypot(...rgb[i].map((channel,k) => channel-rgb[primary][k])) > 145);
        return {
            shape:pick(shapes), pattern:pick(patterns), primary, secondary:contrasting[pick(contrasting)],
            logo:1+Math.floor(Math.random()*(Emblems.names.length-1)), trim:pick(trims)
        };
    }

    function controls(onChange) {
        const $ = id => document.getElementById(id);
        const parts = $('builder').querySelectorAll('[data-part]');
        const grid = $('designChoices');
        let design, part = 'shape';
        function choice(field,index,label) {
            const button = document.createElement('button');
            button.dataset.field = field;
            button.dataset.index = index;
            button.title = label;
            button.setAttribute('aria-label',label);
            button.onclick = () => {
                if (design[field]!==index) onChange({...design,[field]:index});
            };
            return button;
        }
        for (const field of ['primary','secondary']) {
            colours.forEach(({name,hex},i) => {
                const button = choice(field,i,name);
                button.style.setProperty('--paint',hex);
                $(field).append(button);
            });
        }
        $('swapColours').onclick = () => onChange({...design,primary:design.secondary,secondary:design.primary});

        function tile(label,i) {
            const button = choice(part,i,label);
            if (part==='logo') {
                if (i===0) {
                    button.textContent = label;
                    return button;
                }
                const canvas = document.createElement('canvas');
                canvas.width = canvas.height = 160;
                canvas.setAttribute('aria-hidden','true');
                Emblems.draw(canvas.getContext('2d'),i,80,80,147);
                button.append(canvas);
            } else {
                // Keep the middle of each fabric sample clear to show the repeat.
                const sample = {...design,[part]:i};
                if (part==='pattern') sample.logo = 0;
                const caption = document.createElement('span');
                caption.textContent = label;
                button.append(Canopies.render(sample,224),caption);
            }
            return button;
        }

        function show(next,section=part) {
            // The current row of thumbnails is still correct when only its own selection changes.
            const redraw = !design || section!==part || Object.keys(catalogue).some(k => k!==section && design[k]!==next[k]);
            design = next;
            part = section;
            for (const btn of parts) btn.setAttribute('aria-pressed',String(btn.dataset.part===part));
            $('builder').style.setProperty('--main',colours[design.primary].hex);
            $('builder').style.setProperty('--accent',colours[design.secondary].hex);
            grid.hidden = part==='colours';
            $('fabricColours').hidden = !grid.hidden;
            if (grid.hidden) {
                $('mainLabel').querySelector('span').textContent = colours[design.primary].name;
                $('accentLabel').querySelector('span').textContent = colours[design.secondary].name;
                $('swapColours').disabled = design.primary===design.secondary;
            } else if (redraw) {
                grid.dataset.category = part;
                grid.setAttribute('aria-label','Choose a '+part);
                grid.replaceChildren(...catalogue[part].map(tile));
                grid.scrollTop = 0;
            }
            for (const btn of $('builder').querySelectorAll('[data-field]')) {
                btn.setAttribute('aria-pressed',String(design[btn.dataset.field]===Number(btn.dataset.index)));
            }
        }
        for (const btn of parts) btn.onclick = () => show(design,btn.dataset.part);
        function reset() {
            part = 'shape';
            design = undefined;
            $('fabricColours').scrollTop = 0;
        }
        return {show,reset};
    }
    return {read,surprise,controls};
})();
