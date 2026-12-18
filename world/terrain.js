// Detail layers share the landscape's coordinates, even when the sky is cropped in portrait.
(() => {
    'use strict';
    const terrain = document.getElementById('terrain');
    const scenery = document.getElementById('scenery');
    const {sin, cos, PI} = Math;
    const layers = [];

    // Only redraw the small areas of the painting that actually move.
    function layer(x,y,w,h,paint) {
        const canvas = document.createElement('canvas');
        canvas.width = w*2;
        canvas.height = h*2;
        Object.assign(canvas.style, {
            left:x/1672*100+'%', top:y/941*100+'%', width:w/1672*100+'%', height:h/941*100+'%'
        });
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.setTransform(2,0,0,2,-2*x,-2*y);
        terrain.append(canvas);
        layers.push((time,night) => {
            ctx.clearRect(x,y,w,h);
            ctx.save();
            paint(ctx,time,night);
            ctx.restore();
        });
    }

    function glow(ctx,x,y,r,colour,alpha) {
        const haze = ctx.createRadialGradient(x,y,0,x,y,r);
        haze.addColorStop(0,colour);
        haze.addColorStop(1,colour+'00');
        ctx.globalAlpha = alpha;
        ctx.fillStyle = haze;
        ctx.fillRect(x-r,y-r,r*2,r*2);
    }

    // Each spillway has a different lip, bend and drift. The falling ribbons
    // lengthen as they accelerate, breaking up into spray in the clouds.
    function waterfall(x,y,width,drop,bend,drift,tilt) {
        const ribbons = Array.from({length:Math.round(width*1.6)}, (_,i) => ({
            lane:Math.random()-.5, phase:Math.random(), speed:.68+.36*Math.random(),
            length:.04+.16*Math.random(), size:.33+Math.random()**2*width*.075,
            shade:i%5===0
        }));
        const height = t => drop*(.15*t+.85*t*t);
        const center = t => x + bend*(1-(1-t)**10) + drift*t;
        return (ctx,time,night) => {
            const white = `rgb(${255-84*night},${255-5*night},255)`;
            const cyan = `rgb(${21-19*night},139,${217+38*night})`;
            ctx.lineCap = 'round';
            for (const r of ribbons) {
                const p = (time*r.speed + r.phase)%1;
                const wave = sin(8*time + 21*r.lane);
                const side = width*r.lane;
                const px = t => center(t) + side*(.89+.17*t) + wave*t*.7;
                const py = t => y + tilt*r.lane + height(t);
                ctx.strokeStyle = r.shade ? cyan : white;
                ctx.globalAlpha = (r.shade ? .32 : .68-.19*night)*Math.min(1,8*p,4*(1-p));
                const tail = Math.max(0,p-r.length);
                // A fine trail behind the thicker leading edge.
                for (let i=0;i<3;i++) {
                    const t = tail + (p-tail)*i/3;
                    const u = tail + (p-tail)*(i+1)/3;
                    ctx.lineWidth = r.size*(i+1)/3;
                    ctx.beginPath();
                    ctx.moveTo(px(t),py(t));
                    ctx.lineTo(px(u),py(u));
                    ctx.stroke();
                }
            }

            // Occasional droplets peel off the edges, following a short arc.
            ctx.fillStyle = white;
            for (let i=0;i<24;i++) {
                const t = (time*(1.1+.3*sin(i)) + i*.618)%1;
                const side = i%2 ? 1 : -1;
                const sx = center(t*.58) + side*(width*(.36+t*.23) + t*3*sin(i));
                const sy = y + 6 - t*(12+sin(i)*6) + drop*t*t*.76;
                ctx.globalAlpha = .8*sin(t*PI);
                ctx.beginPath();
                ctx.ellipse(sx,sy,.45+.19*cos(i),.55+t,0,0,2*PI);
                ctx.fill();
            }
            for (let i=0;i<8;i++) {
                const t = (time*.42+i*.381)%1;
                const sx = center(1) + width*(.43+t*.45)*sin(i*4.2);
                const sy = y + drop - t*width*.55 + cos(i)*3;
                glow(ctx,sx,sy,width*(.32+t*.43),night>.5 ? '#72dbff' : '#ffffff',.37*sin(t*PI));
            }
        };
    }
    layer(1507,698,122,182,waterfall(1576,711,36,127,-8,-5,-5));
    layer(604,798,78,128,waterfall(645,806,19,87,-5,-1,-2));
    layer(779,849,88,92,waterfall(813,857,23,76,7,2,1));
    layer(75,602,146,120,window.drawWindsock);

    layer(52,724,199,122,(ctx,time,night) => {
        const flicker = .77 + .12*sin(time*3.6) + .07*sin(time*8.4+.5) + .04*sin(time*12.8);
        ctx.globalCompositeOperation = 'lighter';
        glow(ctx,109,777,23+flicker*27,'#ff941e',(.24+night*.53)*flicker);
        glow(ctx,109,776,12,'#ffdc70',.86*flicker);
        ctx.translate(167,818);
        ctx.scale(1,.16);
        glow(ctx,0,0,76,'#ffa936',(.14+.42*night)*flicker);
    });

    // Paint the stationary roof and a little of the neighbouring sky behind
    // the sails once for each lighting state. Only the axle and sails rotate.
    function millBackdrop(image,x,y,scale,dark) {
        const tile = document.createElement('canvas');
        tile.width = tile.height = 208;
        const ctx = tile.getContext('2d');
        ctx.translate(104,104);
        ctx.scale(2,2);
        ctx.drawImage(image,x-160*scale,y-57*scale,104*scale,104*scale,-52,-52,104,104);
        ctx.globalCompositeOperation = 'destination-in';
        const edge = ctx.createRadialGradient(0,0,46,0,0,52);
        edge.addColorStop(0,'white');
        edge.addColorStop(1,'transparent');
        ctx.fillStyle = edge;
        ctx.fillRect(-52,-52,104,104);
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fill(new Path2D('M-52 25 L-36 32 -31 44 -15 44 -9 25 29 25 42 19 52 16 52 52 -52 52Z'));
        ctx.globalCompositeOperation = 'source-over';
        function paint(path,day,night) {
            ctx.fillStyle = dark ? night : day;
            ctx.fill(new Path2D(path));
        }
        paint('M-13 40 L-7 10 19 8 29 38 Q5 38 -13 40','#fff7d9','#edaf7b');
        paint('M6 10 L20 8 29 38 10 39Z','#5081ac','#1f2851');
        paint('M-7 10 L6 10 10 39 6 39Z','#ffc659','#b35633');
        paint('M-10 14 Q0 6 7 -12 Q12 0 24 11 Q6 8 -10 14','#28528e','#10163e');
        paint('M-10 14 Q0 6 7 -12 Q4 0 6 10Z','#ffdc8a','#b3664e');
        paint('M-10 14 Q4 7 24 11 Q6 12 -10 16Z','#813519','#44233b');
        paint('M-15 40 Q3 36 30 38 L30 40 Q5 39 -15 42Z','#93532b','#411f36');
        for (const [wx,wy] of [[-2,19],[-3,32],[17,17],[20,29]]) {
            ctx.fillStyle = dark ? '#ffcd66' : '#71382b';
            ctx.fillRect(wx-1.4,wy-3,2.8,5.5);
            if (dark) glow(ctx,wx,wy,7,'#ff9b32',.65);
            ctx.globalAlpha = 1;
        }
        return tile;
    }
    function mill(x,y,scale,rate,day,dark) {
        const light = millBackdrop(day,x,y,scale,false);
        const dusk = millBackdrop(dark,x,y,scale,true);
        const sail = new Path2D('M12 0 L40 0 39 8 Q28 9 12 2Z');
        const r = 52*scale;
        layer(x-r,y-r,2*r,2*r,(ctx,time,night) => {
            ctx.translate(x-1.5*night,y);
            ctx.scale(scale,scale);
            if (night<1) ctx.drawImage(light,-52,-52,104,104);
            if (night>0) {
                ctx.globalAlpha = night;
                ctx.drawImage(dusk,-52,-52,104,104);
                ctx.globalAlpha = 1;
            }
            ctx.transform(.96,.02,-.16,.96,0,0);
            ctx.rotate(.24+rate*time+.075*sin(time*1.2));
            for (let i=0;i<4;i++) {
                ctx.rotate(PI/2);
                ctx.strokeStyle = '#692a19';
                ctx.lineWidth = .8;
                ctx.fillStyle = i%2 ? '#ff912d' : '#fffada';
                ctx.fill(sail);
                ctx.stroke(sail);
                ctx.fillStyle = '#793d1d';
                ctx.fillRect(0,-1,43,2);
                ctx.fillStyle = '#ffc065';
                ctx.fillRect(3,-1,38,.75);
                for (let k=13;k<=40;k+=4) ctx.fillRect(k,-3.6,.8,4);
                ctx.fillRect(13,-3.6,27,.65);
                ctx.fillStyle = `rgba(12,14,66,${night*.57})`;
                ctx.fill(sail);
            }
            ctx.beginPath();
            ctx.arc(0,0,3.3,0,2*PI);
            ctx.fillStyle = '#6f2916';
            ctx.fill();
            ctx.fillStyle = '#ffca61';
            ctx.fillRect(-1,-1,2,2);
        });
    }

    // Reuse the browser's cached backgrounds so the offline file only needs
    // a single copy of each picture. Failed artwork leaves the still scene intact.
    function picture(el) {
        const url = getComputedStyle(el).backgroundImage;
        const img = new Image();
        img.src = url.replace(/^url\(["']?|["']?\)$/g,'');
        return img.decode().then(() => img);
    }
    Promise.all([picture(scenery),picture(scenery.querySelector('.nightscape'))]).then(([day,dark]) => {
        mill(1612,620,1,.36,day,dark);
        mill(1391,761,.5,.47,day,dark);
    }).catch(error => console.warn('Could not animate windmills',error));

    let frame, last = 0, time = 0;
    function tick(now) {
        frame = requestAnimationFrame(tick);
        if (now-last<32) return;
        time += Math.min(.1,(now-last)/1000);
        last = now;
        const night = Number(scenery.style.getPropertyValue('--night'));
        for (const paint of layers) paint(time,night);
    }
    function playback() {
        cancelAnimationFrame(frame);
        last = 0;
        if (!document.hidden && !document.documentElement.classList.contains('still')) {
            frame = requestAnimationFrame(tick);
        }
    }
    new MutationObserver(playback).observe(document.documentElement,{attributeFilter:['class']});
    document.addEventListener('visibilitychange',playback);
    playback();
})();
