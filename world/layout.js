// One scattering of slots per class size and viewport. Scores choose who
// occupies each altitude, so editing a score never shuffles the whole class.
window.skyLayout = (() => {
    const aspect = 1.62; // tag, canopy and basket
    let previous;

    // Intersect this altitude with the balloons above it. A basket needs
    // less clearance than a canopy, so neighbours can tuck in below it.
    function openings(slots,width,y,size,gap) {
        let spaces = [[size*.51,width-size*.51]];
        for (const other of slots) {
            const dy = y-other.y;
            if (dy >= (other.size+size)*.82) continue;
            const basket = dy >= other.size*.52 + size*.81;
            const clearance = (basket ? .31 : .5)*other.size + (.5+gap)*size;
            const lo = other.x-clearance;
            const hi = other.x+clearance;
            const remaining = [];
            for (const [left,right] of spaces) {
                if (left < lo) remaining.push([left,Math.min(right,lo)]);
                if (right > hi) remaining.push([Math.max(left,hi),right]);
            }
            spaces = remaining;
            if (!spaces.length) break;
        }
        return spaces;
    }

    function scatter(width,height,count) {
        // On narrow screens the crown tilts beside the name, below the tools.
        const crown = size => Math.min(height*.2,width<=620 ? 54 : Math.min(60,Math.max(22,.22*size))+4);
        if (count === 1) {
            const size = Math.min(width*.74,height*.44);
            return [{ x:width/2,y:crown(size)+size*aspect/2,size }];
        }
        const sparse = count<15;
        const cap = count<=3 ? .35 : count<=6 ? .305 : .28;
        let size = Math.min(height*cap,width*.41,Math.sqrt(width*height/(count*aspect))*.8);
        const controls = Math.min(height*.3,77,Math.max(58,width*.044+10));

        // Try a few routes down through the open sky before sizing down.
        // Small classes get extra separation and more variation in altitude.
        for (let attempt=0;attempt<180;attempt++) {
            if (attempt && attempt%10===0) size *= .957;
            const lead = size*1.2;
            const top = crown(lead)+lead*aspect/2;
            const bottom = height-size*.83;
            const first = Math.max(top+Math.max(.215*size,(bottom-top)/count*.65),controls+size*.82);
            const slots = [{x:width/2,y:top,size:lead}];
            if (first>bottom) continue;
            const step = (bottom-first)/Math.max(1,count-2);
            for (let rank=1;rank<count;rank++) {
                const jitter = (Math.random()-.5)*(sparse ? .68 : .32);
                const y = rank===count-1 ? bottom :
                    first + step*(rank-1+(rank===1 ? Math.abs(jitter) : jitter));
                const spaces = openings(slots,width,y,size,sparse ? .055 : .02);
                if (!spaces.length) break;
                // Prefer wide gaps without always choosing the exact middle.
                const space = spaces.map(([a,b]) => ({a,b,weight:(b-a+size*.2)*(.6+Math.random())}))
                    .sort((a,b) => b.weight-a.weight)[0];
                const bias = sparse ? .1 + .8*Math.random() : Math.random()**2;
                const f = Math.random()<.5 ? bias : 1-bias;
                slots.push({x:space.a+(space.b-space.a)*f,y,size});
            }
            if (slots.length===count) return slots;
        }
        // An unusually narrow embedded view can always fit a single file.
        const unit = (height-controls)/(count+.2);
        size = Math.min(width*.8,unit/1.7);
        return Array.from({length:count},(_,i) => ({
            x:width/2,y:controls+unit*(i+(i ? .7 : .6)),size:i ? size : size*1.2
        }));
    }

    // Let long labels borrow a little clear sky on either side. Check this
    // once per layout, including the bobbing range of neighbouring balloons.
    function labelRoom(slots,width) {
        for (const a of slots) {
            let left = a.x, right = width-a.x;
            const top = a.y-.82*a.size, bottom = a.y-.50*a.size;
            for (const b of slots) {
                if (a===b || bottom<b.y-.82*b.size || top>b.y+.84*b.size) continue;
                const distance = Math.abs(a.x-b.x);
                // Two adjacent labels share the gap. Beside a canopy reserve its full radius.
                const room = top<b.y-.50*b.size ? distance*a.size/(a.size+b.size) : distance-.5*b.size;
                if (b.x<a.x) left = Math.min(left,room);
                else right = Math.min(right,room);
            }
            const limit = space => Math.max(51,Math.min(59,100*space/a.size-2));
            a.labelLeft = limit(left);
            a.labelRight = limit(right);
        }
    }
    return function skyLayout(width,height,entries) {
        const count = entries.length;
        if (!count || width<1 || height<1) return [];
        if (!previous || width!==previous.width || height!==previous.height || count!==previous.count) {
            previous = {width,height,count,slots:scatter(width,height,count)};
            labelRoom(previous.slots,width);
        }
        const result = [];
        entries.map((entry,i) => i).sort((a,b) => entries[b].points-entries[a].points)
            .forEach((index,rank) => {result[index] = previous.slots[rank];});
        return result;
    };
})();
