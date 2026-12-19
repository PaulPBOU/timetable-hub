(() => {
    'use strict';
    const scenery = document.getElementById('scenery');
    const journey = document.getElementById('journey');

    function node(parent,className) {
        const el = document.createElement('div');
        el.className = className;
        parent.append(el);
        return el;
    }

    // Left, top, width and height in hundredths of the opening view. A lap
    // can be several views wide. The opening composition starts at the pier.
    function route(name,seconds,length,landmarks) {
        const track = journey.querySelector('.'+name);
        track.style.setProperty('--length',length/100);
        track.style.setProperty('--duration',seconds+'s');
        const laps = [node(track,'lap'),node(track,'lap')];
        function item([type,x,y,w,h,opacity=1],spill) {
            const left = (x+length)%length;
            function place(parent,pos) {
                const el = node(parent,'landmark '+type);
                Object.assign(el.style,{
                    left:pos/length*100+'%',top:y+'%',width:w/length*100+'%',height:h+'%',opacity
                });
                decorate(el,type.split(' ')[0]);
            }
            // Objects crossing the start are also visible on the first frame.
            if (spill) {
                if (left+w>length) place(laps[0],left-length);
            } else {
                for (const lap of laps) place(lap,left);
            }
        }
        // The end of the previous lap paints behind the current one.
        for (const entry of landmarks) item(entry,true);
        for (const entry of landmarks) item(entry,false);
    }

    function clouds(name,seconds,length,items) {
        route(name,seconds,length,items.map(([kind,...geometry])=>['cloudbank '+kind,...geometry]));
    }

    function build() {
        clouds('cirrus',480,168,[
            ['b',10,2,23,10,.35], ['c reverse',63,29,42,17,.21],
            ['a',110,17,31,15,.36], ['b reverse',137,49,32,10,.52]
        ]);
        clouds('towers',410,202,[
            ['a',-32,19,62,58], ['c',-19,47,51,27,.85],
            ['b reverse',56,64,48,19,.62],
            ['a reverse',68,28,74,49], ['c',96,15,43,37,.96],
            ['b',115,56,47,22,.8], ['c reverse',138,42,53,34,.95]
        ]);
        clouds('horizon',302,175,[
            ['c reverse',-11,62,39,25], ['b',7,64,38,17,.78],
            ['a',22,71,34,24], ['c',47,66,45,23],
            ['b reverse',68,72,49,17], ['a',87,64,50,27],
            ['b',114,63,45,24], ['a reverse',139,69,48,22],
            ['a',-18,76,61,28], ['c reverse',24,74,57,31],
            ['a reverse',65,74,57,31], ['b',99,74,62,27], ['c',132,71,50,35],
            ['a',5,82,71,37], ['b reverse',54,83,81,34], ['c reverse',107,80,74,43]
        ]);
        route('islands',240,240,[
            ['village',-9,75,39,17,.82],
            ['isles',25,72,59,31,.97],
            ['mill',82,63,29,30],
            ['village reverse',108,70,55,25],
            ['isles reverse',159,72,44,26,.87],
            ['mill reverse',198,67,29,28],
            ['mill',12,72,15,15,.88],
            ['mill',142,79,21,22]
        ]);
        clouds('foam',159,201,[
            ['b reverse',-4,84,43,24], ['a',21,89,31,25],
            ['c',42,87,57,30], ['a reverse',80,79,42,36],
            ['a',105,85,53,29], ['c reverse',137,82,40,30],
            ['b',160,84,53,25]
        ]);
        route('foreground',90,165,[
            ['harbour',-8.5,60,47,44],
            ['orchard',89,77,65,29]
        ]);
        clouds('wisps',30,122,[
            ['b',-22,81,44,14,.5], ['c',34,56,26,12,.18],
            ['b reverse',60,72,36,17,.35], ['a',89,90,38,21,.75]
        ]);
    }

    // All effects travel with their own sprite. A margin lets the canvas
    // start drawing just before the landmark enters the viewport.
    const active = new Set();
    const effects = new WeakMap();
    const observer = new IntersectionObserver(entries => {
        for (const {target,isIntersecting} of entries) {
            const paint = effects.get(target);
            if (isIntersecting) active.add(paint);
            else active.delete(paint);
        }
        refresh();
    },{root:journey,rootMargin:'120px'});

    function detail(el,x,y,w,h,width,height,draw) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        Object.assign(canvas.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
        const ctx = canvas.getContext('2d');
        effects.set(canvas,(time,night) => {
            ctx.clearRect(0,0,width,height);
            ctx.save();
            draw(ctx,time,night);
            ctx.restore();
        });
        el.append(canvas);
        observer.observe(canvas);
    }

    // Each stream curves over a different lip. Its ribbons accelerate and
    // stretch as they fall, then dissolve into drifting spray at the base.
    function falls(el,x,y,w,h,bend) {
        const arc = bend/w*44;
        const side = Math.min(0,arc);
        const width = 156+Math.abs(arc);
        detail(el,x+(side-78)*w/44,y-1,width*w/44,h*1.18,Math.round(width),330,(ctx,time,night) => {
            const center = t => 78-side+arc*(1-(1-t)**7);
            const down = t => 8+260*t*(.19+.81*t);
            ctx.lineCap = 'round';
            if (night) {
                const gleam = ctx.createLinearGradient(0,8,0,278);
                gleam.addColorStop(0,'#a3faff');
                gleam.addColorStop(.35,'#16c4ff');
                gleam.addColorStop(1,'#47ceff6a');
                ctx.strokeStyle = gleam;
                // A translucent sheet keeps the moonlit water continuous
                // between the narrower moving highlights.
                for (let i=0;i<9;i++) {
                    ctx.globalAlpha = night*(.37+.14*Math.cos(i*1.7+time*2));
                    ctx.lineWidth = 7;
                    ctx.beginPath();
                    for (let j=0;j<=20;j++) {
                        const t = j/20;
                        ctx.lineTo(center(t)+5*(i-4)+1.4*Math.sin(i+t*7-time*3),down(t));
                    }
                    ctx.stroke();
                }
            }
            for (let i=0;i<50;i++) {
                const p = (time*(.62+.18*Math.cos(i)) + i*.618034)%1;
                const trail = Math.max(0,p-.14-.085*Math.sin(i));
                const lane = 20*Math.sin(i*3.65) + 1.4*Math.sin(time*5+i)*p;
                const shade = i%6===0;
                ctx.strokeStyle = shade ? '#0079cf' : '#e5ffff';
                ctx.globalAlpha = (shade ? .32 : .72-.29*night)*Math.min(1,6*p,4-4*p);
                ctx.lineWidth = 1+i%4;
                ctx.beginPath();
                ctx.moveTo(center(trail)+lane,down(trail));
                const mid = (trail+p)*.5;
                ctx.lineTo(center(mid)+lane,down(mid));
                ctx.lineTo(center(p)+lane,down(p));
                ctx.stroke();
            }
            for (let i=0;i<21;i++) {
                const t = (time*.9+i*.728)%1;
                const dx = (i%2 ? 1 : -1)*(16+t*(18+Math.sin(i)*12));
                ctx.fillStyle = '#d2ffff';
                ctx.globalAlpha = .85*Math.sin(t*Math.PI);
                ctx.beginPath();
                ctx.ellipse(center(.8*t)+dx,25-25*t+215*t*t,1.5,1+3*t,0,0,Math.PI*2);
                ctx.fill();
            }
            for (let i=0;i<7;i++) {
                const t = (time*.5+i*.381)%1;
                const px = center(1)+Math.sin(i*7.3)*(12+25*t);
                const py = 276-t*23+6*Math.cos(i);
                const mist = ctx.createRadialGradient(px,py,0,px,py,34);
                mist.addColorStop(0,`rgb(${255-162*night},${255-33*night},255)`);
                mist.addColorStop(1,'#b2ecff00');
                ctx.globalAlpha = .73*Math.sin(t*Math.PI);
                ctx.fillStyle = mist;
                ctx.fillRect(px-34,py-34,68,68);
            }
        });
    }

    function windsock(ctx,time,night) {
        ctx.filter = 'brightness('+(1-.42*night)+')';
        const seam = k => {
            const p = k/7;
            const wave = 23*Math.sin(2.1*time-4*p)+9*Math.sin(4*time-8*p);
            return [91+315*p,77+85*p+wave*p,59-46*p];
        };
        for (let i=6;i>=0;i--) {
            const [x,y,r] = seam(i);
            const [u,v,s] = seam(i+1);
            const grad = ctx.createLinearGradient(x,y-r,x-.38*r,y+r);
            const colors = i%2 ? ['#fffdec','#fff1eb','#d3b0bf','#fff5c8']
                : ['#ffb376','#ff3428','#b40326','#ff5525'];
            [0,.21,.68,1].forEach((stop,k)=>grad.addColorStop(stop,colors[k]));
            ctx.strokeStyle = ctx.fillStyle = grad;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x+10,y-r);
            ctx.lineTo(u+10,v-s);
            ctx.bezierCurveTo(u+s*.6,v-s*.73,u+s*.42,v+s*.71,u,v+s);
            ctx.lineTo(x,y+r);
            ctx.bezierCurveTo(x+r*.42,y+r*.71,x+r*.6,y-r*.73,x+10,y-r);
            ctx.stroke();
            ctx.fill();
        }
        ctx.beginPath();
        ctx.ellipse(93,77,25,58,.12,0,2*Math.PI);
        ctx.fillStyle = '#9b0321';
        ctx.fill();
        ctx.strokeStyle = '#ffcf8d';
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.strokeStyle = '#763824';
        ctx.beginPath();
        ctx.moveTo(86,27);
        ctx.lineTo(9,65);
        ctx.lineTo(83,123);
        ctx.moveTo(9,65);
        ctx.lineTo(91,77);
        ctx.stroke();
    }

    // Window locations in the original artwork, expressed as percentages.
    const lights = {
        mill:[[42,20],[42,25.8],[42,31],[68.3,34.4],[72,38.3],[81.3,42]],
        village:[[16.5,47.8],[48,33.7],[52.5,17],[53.7,17],[51,35],[55.7,32],[62,43],[85,52.5]],
        isles:[[5.6,45],[16.5,39.5],[23.4,29],[24.5,28],[25.6,31],[28.7,37.6],[33.3,52.2],
            [40.6,53.7],[46.7,43.5],[61.7,48],[78.3,58],[82,56],[92,39.5]]
    };
    function decorate(el,type) {
        for (const [x,y] of lights[type] || []) {
            const light = node(el,'lit');
            Object.assign(light.style,{left:x+'%',top:y+'%',width:type==='mill' ? '8%' : '4.1%'});
        }
        if (type==='mill') {
            el.append(document.getElementById('sails').content.cloneNode(true));
            falls(el,26.1,46,7.6,46,-3.1);
        } else if (type==='isles') {
            falls(el,21.4,40,1.83,36,-.55);
            falls(el,38.6,55.4,2,25, .8);
        } else if (type==='harbour') {
            detail(el,31.4,8,24.8,25,440,222,windsock);
            node(el,'lantern');
        }
    }

    let time = 0, last = 0, frame;
    function paint() {
        const night = Number(scenery.style.getPropertyValue('--night'));
        for (const draw of active) draw(time,night);
    }
    function update(now) {
        if (now-last>=32) {
            time += Math.min(.1,(now-last)/1000);
            last = now;
            paint();
        }
        frame = requestAnimationFrame(update);
    }
    function refresh() {
        cancelAnimationFrame(frame);
        if (document.hidden || !active.size) return;
        paint();
        last = performance.now();
        if (!document.documentElement.classList.contains('still')) {
            frame = requestAnimationFrame(update);
        }
    }
    build();
    new MutationObserver(refresh).observe(document.documentElement,{attributeFilter:['class']});
    new MutationObserver(() => {
        if (document.documentElement.classList.contains('still')) paint();
    }).observe(scenery,{attributeFilter:['style']});
    document.addEventListener('visibilitychange',refresh);
})();
