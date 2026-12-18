// Render the two independent sprite sheets once per design, not on animation frames.
window.Balloons = (() => {
    const pilots = ['Owl', 'Red panda', 'Frog', 'Rabbit', 'Otter', 'Dragon', 'Polar bear', 'Penguin',
        'Cat', 'Husky', 'Tiger', 'Panda', 'Axolotl', 'Retriever', 'Koala', 'Triceratops'];
    const styles = ['Moon', 'Raspberry', 'Clover', 'Sun', 'Honeybee', 'Dragon', 'Snowflake', 'Ocean',
        'Heart', 'Saturn', 'Phoenix', 'Panda', 'Blossom', 'Crown', 'Rainbow', 'Lightning'];
    const colours = ['Original', 'Red', 'Orange', 'Yellow', 'Green', 'Turquoise', 'Blue', 'Purple', 'Pink'];
    const hues = [0, 355, 23, 48, 108, 175, 213, 266, 326];
    const sheets = ['gondolas', 'canopies'].map(name => {
        const image = new Image();
        image.src = 'world/art/' + name + '.webp';
        return image;
    });
    const ready = Promise.all(sheets.map(image => image.decode()));
    const cache = new Map();
    // The basket centres are slightly right of the sprite centres due to the scarves.
    const centres = [188,496,805,1119,184,493,802,1110,187,493,800,1121,188,493,800,1118];
    const boxes = [
        [12,10,294,303],[315,10,302,302],[629,10,291,302],[938,0,296,313],
        [8,323,298,304],[315,316,322,311],[627,318,293,309],[938,327,297,300],
        [9,634,292,304],[315,628,302,310],[630,634,294,304],[942,634,295,304],
        [12,942,303,309],[318,942,309,309],[633,947,314,304],[949,939,294,312]
    ];

    // Map fabric to the selected hue, retaining shadows, highlights and gold trim.
    function paint(ctx, pilot, index, colour) {
        const {width, height} = ctx.canvas;
        const pixels = ctx.getImageData(0, 0, width, height);
        const data = pixels.data;
        const h = hues[colour] / 60;
        const k = 1 - Math.abs(h % 2 - 1);
        const rgb = [[1,k,0],[k,1,0],[0,1,k],[0,k,1],[k,0,1],[1,0,k]][Math.floor(h)];
        const scarfHue = [225,355,88,37,175,281,203,215,338,222,356,85,330,37,270,82][index];
        const ramp = value => Math.max(0,Math.min(1,value));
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
            } else {
                const gold = ramp((hue-15)/10)*ramp((61-hue)/9);
                if (index===4) blend *= ramp((hi-122)/90);
                else if (index===3 || index===13) blend *= 1-gold*ramp((y-.49)*15);
                else blend *= 1-gold;
            }
            for (let n=0;n<3;n++) data[i+n] += (lo+c*rgb[n]-data[i+n])*blend;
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

    function rig(entry, showPoints=true) {
        const wrap = document.createElement('div');
        wrap.className = 'rig';
        wrap.innerHTML = '<div class="tag"><span dir="auto"></span><b></b></div>' +
            '<div class="lift"><i class="line left"></i><i class="line right"></i></div>';
        wrap.querySelector('.tag span').textContent = entry.name || 'Your pilot';
        const length = entry.name.length + (showPoints ? String(entry.points).length : 0);
        if (length > 7) wrap.firstChild.classList.add(length > 10 ? 'longer' : 'long');
        const points = wrap.querySelector('b');
        if (showPoints) points.textContent = entry.points;
        else points.remove();
        wrap.lastChild.append(sprite('style',entry.style,entry.paint),sprite('pilot',entry.pilot,entry.scarf));
        return wrap;
    }
    return {ready, pilots, styles, colours, hues, rig, sprite};
})();
