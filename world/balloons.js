// Render the two independent sprite sheets once per design, not on animation frames.
window.Balloons = (() => {
    const pilots = ['Owl', 'Red panda', 'Frog', 'Rabbit', 'Otter', 'Dragon', 'Polar bear', 'Penguin',
        'Cat', 'Husky', 'Tiger', 'Panda', 'Axolotl', 'Retriever', 'Koala', 'Triceratops'];
    const styles = ['Moon', 'Raspberry', 'Clover', 'Sun', 'Honeybee', 'Dragon', 'Snowflake', 'Ocean',
        'Heart', 'Saturn', 'Phoenix', 'Panda', 'Blossom', 'Crown', 'Rainbow', 'Lightning'];
    const colours = ['Original', 'Red', 'Orange', 'Yellow', 'Green', 'Turquoise', 'Blue', 'Purple', 'Pink', 'Black', 'Silver'];
    const hues = [0, 355, 23, 48, 108, 175, 213, 266, 326];
    const swatches = hues.map((h,i) => i ? 'hsl('+h+' 85% 53%)' :
        'conic-gradient(#ff4771,#ffe14e,#4eda72,#34adff,#a252ee,#ff4771)');
    swatches.push('#08090e','linear-gradient(135deg,#9aa5b5,#fafcff 44%,#c2ccda 68%,#8794a2)');
    // Only the multi-file local copy needs packaged sprites. File URLs
    // otherwise block pixel reads for both fabric colours and rabbit scarves.
    // The single-file offline build already embeds these two images.
    function localSheets() {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'world/art/local-sprites.js';
            script.onload = () => resolve(script.sheets);
            script.onerror = () => reject(new Error('Could not load ' + script.src));
            document.head.append(script);
        });
    }
    const sheets = [];
    async function loadSheets() {
        const local = document.currentScript?.src.startsWith('file:') ? await localSheets() : null;
        for (const name of ['gondolas', 'canopies']) {
            const image = new Image();
            if (local) image.src = local[name];
            else image.src = 'world/art/' + name + '.webp';
            sheets.push(image);
        }
        await Promise.all(sheets.map(image => image.decode()));
    }
    const labelFont = '1000 100px Nunito';
    const ready = Promise.all([loadSheets(),document.fonts.load(labelFont).catch(() => {})]);
    const metrics = document.createElement('canvas').getContext('2d');
    const cache = new Map();
    // The basket centres are slightly right of the sprite centres due to the scarves.
    const centres = [188,496,805,1119,184,493,802,1110,187,493,800,1121,188,493,800,1118];
    const boxes = [
        [12,10,294,303],[315,10,302,302],[629,10,291,302],[938,0,296,313],
        [8,323,298,304],[315,316,322,311],[627,318,293,309],[938,327,297,300],
        [9,634,292,304],[315,628,302,310],[630,634,294,304],[942,634,295,304],
        [12,942,303,309],[318,942,309,309],[633,947,314,304],[949,939,294,312]
    ];
    // A few pilots have fur the same colour as their scarf. Protect their
    // paws (left and right centres, top edge) from high-contrast dyes.
    const paws = {
        1:[138,240,175], 2:[130,232,175], 3:[136,237,181], 5:[134,239,186],
        9:[140,235,185], 12:[129,222,180], 13:[133,230,181], 15:[129,228,185]
    };

    // Map fabric to the selected hue, retaining shadows, highlights and gold trim.
    function paint(ctx, pilot, index, colour) {
        const {width, height} = ctx.canvas;
        const pixels = ctx.getImageData(0, 0, width, height);
        const data = pixels.data;
        const h = (hues[colour] ?? 0) / 60;
        const k = 1 - Math.abs(h % 2 - 1);
        const rgb = [[1,k,0],[k,1,0],[0,1,k],[0,k,1],[k,0,1],[1,0,k]][Math.floor(h)];
        const scarfHue = [225,355,88,37,175,281,203,215,338,222,356,85,330,37,270,82][index];
        const ramp = value => Math.max(0,Math.min(1,value));
        const neutral = colour === 9 || colour === 10;
        const paw = neutral && pilot && paws[index];
        for (let i = 0; i < data.length; i += 4) {
            if (data[i+3] < 30) continue;
            const x = (i/4 % width)/width;
            const y = Math.floor(i/4 / width)/height;
            if (pilot && (y < .426 || y > .72)) continue;
            const r = data[i], g = data[i+1], b = data[i+2];
            const hi = Math.max(r,g,b), lo = Math.min(r,g,b), c = hi-lo;
            if (c < 5) continue;
            const hue = ((hi === r ? (g-b)/c : hi === g ? 2+(b-r)/c : 4+(r-g)/c)*60+360)%360;
            let blend = ramp((c-5)/20);
            if (pilot) {
                const diff = Math.abs(hue-scarfHue);
                blend *= ramp((34-Math.min(diff,360-diff))/16);
                if (x>.29) blend *= ramp((y-.50)*32);
                if (x>.34) blend *= ramp((.69-y)*36);
                if (paw && x>.28) {
                    const dx = (x*width - paw[x<.6 ? 0 : 1])/31;
                    const dy = Math.min(0,(y*height-paw[2]-21)/22);
                    blend *= ramp((dx*dx+dy*dy-.86)*4);
                }
                if (neutral && index===3 && x>.29) blend *= ramp((c-66)/55);
                if (neutral && index===13) blend *= ramp((y-.492-ramp((x-.16)*5)*.06)*130);
                if (neutral && index===5) blend *= ramp((y-.462-ramp((x-.20)*6)*.08)*75);
            } else {
                const gold = ramp((hue-15)/10)*ramp((61-hue)/9);
                if (neutral) blend *= ramp((218-lo)/105);
                // Keep the sun, honeybee face and rainbow legible on dark silk.
                if (neutral && index===3) {
                    const radius = Math.hypot(x-.51,y-.328);
                    const ray = radius<.314 && y<.63 ? ramp((hue-24)/7) : 0;
                    blend *= ramp((radius-.13)*80)*(1-Math.max(ray, y>.5 ? gold : 0))*ramp((c-90)/70);
                } else if (index===4 && colour===9) blend *= ramp((216-hi)/58)*ramp((29-hue)/7);
                else if (neutral && index===14) blend *= ramp((hue-165)/15)*ramp((208-hue)/10);
                else if (neutral && index===13) blend *= ramp((hue-170)/20);
                else if (index===4) blend *= ramp((hi-122)/90);
                else if (index===3 || index===13) blend *= 1-gold*ramp((y-.49)*15);
                else blend *= 1-gold;
            }
            if (!blend) continue;
            if (neutral) {
                // Keep shiny folds visible even on black silk. Pale fabric needs
                // stronger shadow contrast to distinguish seams and embroidery.
                const tone = colour === 9 ? 2 + hi*.11 + lo*.26 + 76*(lo/255)**3 : hi*.72 + lo*.25;
                data[i] += (tone*.96-r)*blend;
                data[i+1] += (tone-g)*blend;
                data[i+2] += (tone*1.04+4-b)*blend;
            } else {
                for (let n=0;n<3;n++) data[i+n] += (lo+c*rgb[n]-data[i+n])*blend;
            }
        }
        ctx.putImageData(pixels,0,0);
    }

    function sprite(kind, index, colour = 0) {
        const pilot = kind === 'pilot';
        const key = [kind,index,colour].join('-');
        const canvas = document.createElement('canvas');
        const box = pilot ? boxes[index] : [16+index%4*306, [25,332,636,941][index>>2],304,294];
        canvas.width = box[2];
        canvas.height = box[3];
        const ctx = canvas.getContext('2d');
        if (cache.has(key)) {
            ctx.drawImage(cache.get(key),0,0);
        } else {
            ctx.drawImage(sheets[pilot ? 0 : 1], ...box, 0,0,canvas.width,canvas.height);
            if (colour) paint(ctx,pilot,index,colour);
            if (cache.size > 64) cache.delete(cache.keys().next().value);
            cache.set(key,canvas);
        }
        canvas.className = kind;
        if (pilot) canvas.style.setProperty('--centre', ((centres[index]-box[0])/box[2]*100)+'%');
        canvas.setAttribute('aria-hidden','true');
        return canvas;
    }

    // Measure once per name, in ems, including the label's tracking. The
    // name slot handles changing rank, score and balloon size in CSS.
    function fitName(slot,name) {
        const text = document.createElement('span');
        text.dir = 'auto';
        text.textContent = name;
        slot.replaceChildren(text);
        slot.classList.add('name-slot');
        metrics.font = labelFont+', "Segoe UI", sans-serif';
        const em = metrics.measureText(name).width/100 - .035*(Array.from(name).length-1) + .06;
        slot.style.setProperty('--name-em',em.toFixed(3));
        return em;
    }
    function label(tag,entry) {
        const slot = tag.querySelector('.name-slot');
        const name = entry.name || 'Your pilot';
        if (slot.textContent!==name) tag.classList.toggle('wide',fitName(slot,name)>2.65);
        const points = tag.querySelector('b');
        if (points) {
            points.textContent = entry.points;
            const digits = String(entry.points).length;
            if (tag.dataset.digits!==String(digits)) tag.dataset.digits = digits;
        }
    }

    function canopy(entry) {
        if (!entry.design) return sprite('style',entry.style,entry.paint);
        const canvas = Canopies.render(entry.design);
        canvas.classList.add('custom');
        return canvas;
    }

    function rig(entry, showPoints=true) {
        const wrap = document.createElement('div');
        wrap.className = 'rig';
        wrap.innerHTML = '<div class="tag"><div class="name-slot"></div></div>' +
            '<div class="lift"><i class="line left"></i><i class="line right"></i></div>';
        const tag = wrap.firstChild;
        if (showPoints) tag.append(document.getElementById('balloon-score').content.cloneNode(true));
        label(tag,entry);
        const pilot = sprite('pilot',entry.pilot,entry.scarf);
        pilot.dataset.scarf = entry.scarf;
        wrap.lastChild.append(canopy(entry),window.Pilots ? Pilots.create(pilot,entry.pilot,!showPoints) : pilot);
        return wrap;
    }
    return {ready, pilots, styles, colours, hues, swatches, rig, sprite, fitName, label, canopy};
})();
