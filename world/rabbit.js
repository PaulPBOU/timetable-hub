// Rabbit's long ears, paw pads and muzzle each have their own articulation.
window.Rabbit = (() => {
    'use strict';
    const {sin,cos,PI} = Math;
    // Coordinates are three times the 296 x 313 rabbit sprite. Extra room
    // above and beside the basket lets the ears and paws move past its edges.
    const width = 888, height = 939, margin = 144, above = 300;
    const paths = {
        leftEar:'M105 0 H505 V142 L440 150 352 200 292 250 94 139Z',
        rightEar:'M544 148 L571 0 H818 V198 L736 215 699 199 611 167Z',
        head:'M240 420 L260 240 341 235 Q357 161 441 149 Q486 138 506 167 L550 165 Q572 125 634 146 Q706 161 704 209 L753 234 855 355 817 544 725 542 Q684 543 628 573 Q580 591 503 566 Q452 518 350 535 L305 506 278 481 247 440Z',
        muzzle:'M467 397 Q466 366 521 355 Q568 346 592 358 Q604 362 626 351 Q683 337 696 375 Q675 536 614 551 Q563 572 533 523 Q510 480 467 397Z',
        tail:'M0 384 L184 398 242 452 272 491 304 520 Q339 549 404 537 L412 561 Q374 574 344 606 L289 602 237 582 202 660 0 672Z',
        basket:'M191 619 H876 V939 H190Z',
        rail:'M254 647 Q251 626 300 618 Q542 605 778 616 Q821 615 825 651 L818 685 Q799 701 770 694 Q528 682 281 704 Q243 698 254 647Z',
        collar:'M314 523 Q419 492 545 529 Q667 521 736 508 Q777 574 719 602 C559 680 538 590 402 582 Q335 604 314 523Z'
    };
    for (const name in paths) paths[name] = new Path2D(paths[name]);

    function part(ctx,source,name) {
        ctx.save();
        ctx.clip(paths[name]);
        ctx.drawImage(source,0,0,width,height);
        ctx.restore();
    }
    function oval(ctx,x,y,rx,ry,fill,angle=0) {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.ellipse(x,y,rx,ry,angle,0,2*PI);
        ctx.fill();
    }
    function gradient(ctx,top,bottom,colors) {
        const g = ctx.createLinearGradient(0,top,0,bottom);
        colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
        return g;
    }
    function smooth(t) {
        const a = Math.min(1,Math.max(0,t));
        return a*a*(3-2*a);
    }
    function windowed(t,start,end,ramp) {
        return smooth((t-start)/ramp)*smooth((end-t)/ramp);
    }

    // The eyelid curves close over the iris while its pupil tracks the
    // target. The original smiling eyes show through on a complete blink.
    function eye(ctx,x,y,scale,yaw,pitch,open) {
        if (open<=.025) return;
        ctx.save();
        ctx.translate(x,y);
        ctx.scale(scale,scale);
        const fur = ctx.createRadialGradient(0,0,72,0,0,87);
        fur.addColorStop(0,'#fcf3ee');
        fur.addColorStop(1,'#fcf3ee00');
        ctx.globalAlpha = smooth(open*4);
        ctx.save();
        ctx.rotate(-.14);
        ctx.scale(1,.58);
        oval(ctx,0,0,87,87,fur);
        ctx.restore();
        const lid = 20*(1-open);
        ctx.beginPath();
        ctx.moveTo(-53,lid);
        ctx.bezierCurveTo(-51,lid-74*open-35*(1-open),45,lid-82*open-55*(1-open),52,lid-7);
        ctx.bezierCurveTo(50,lid+64*open-55*(1-open),-44,lid+61*open-35*(1-open),-53,lid);
        ctx.closePath();
        ctx.fillStyle = '#fffdf7';
        ctx.fill();
        ctx.strokeStyle = '#4b211e';
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.save();
        ctx.clip();
        const cx = 18*yaw, cy = 12*pitch-6;
        oval(ctx,cx,cy,45,48,gradient(ctx,-48,39,['#190e18','#713022','#db761a','#ffcd6c']));
        oval(ctx,cx,cy-4,32,37,'#1f1017');
        oval(ctx,cx-12,cy-21,12,13,'#fff');
        oval(ctx,cx+17,cy+8,6,6,'#fff8d7');
        ctx.restore();
        ctx.beginPath();
        ctx.moveTo(-55,lid);
        ctx.bezierCurveTo(-51,lid-74*open-35*(1-open),45,lid-82*open-55*(1-open),54,lid-7);
        ctx.lineWidth = 10;
        ctx.strokeStyle = '#2b151b';
        ctx.stroke();
        ctx.restore();
    }

    // The sprite is already cheering. Keep the nose and cheeks, and let the
    // original mouth open from just below the nose as the paws rise.
    function muzzle(ctx,source,happy) {
        if (happy>=1) return;
        ctx.save();
        const fur = ctx.createLinearGradient(0,346,0,554);
        fur.addColorStop(0,'#fff5ed00');
        fur.addColorStop(.085,'#fff5ed');
        fur.addColorStop(.47,'#fcf0e8');
        fur.addColorStop(.72,'#fae8de');
        fur.addColorStop(.89,'#f5dace');
        fur.addColorStop(1,'#efcbbf00');
        ctx.fillStyle = fur;
        ctx.fill(paths.muzzle);
        if (happy>0) {
            ctx.save();
            ctx.translate(605,378);
            ctx.scale(.55+.45*happy,.1+.9*happy);
            ctx.translate(-605,-378);
            part(ctx,source,'muzzle');
            ctx.restore();
        }
        ctx.globalAlpha = 1-happy;
        ctx.strokeStyle = '#7b443a';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(603,353);
        ctx.lineTo(605,380);
        ctx.stroke();
        ctx.strokeStyle = '#582f29';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(553,389);
        ctx.quadraticCurveTo(580,398,605,380);
        ctx.quadraticCurveTo(629,393,650,380);
        ctx.stroke();
        ctx.restore();
    }

    // Arms pivot at the shoulder. The pads turn towards the viewer when
    // the paws leave the rail; the basket itself never leaves the ropes.
    function paw(ctx,side,lift,wave,jump,armOnly) {
        ctx.save();
        const x = (side<0 ? 431 : 723)+side*(176*lift+wave*16);
        const y = 613-jump-245*lift+wave*30;
        if (armOnly) {
            ctx.beginPath();
            ctx.moveTo(555+side*115,593-jump);
            ctx.quadraticCurveTo(x-side*40,y+lift*159,x,y);
            ctx.lineWidth = 120;
            ctx.strokeStyle = '#9e5e48';
            ctx.stroke();
            ctx.lineWidth = 110;
            ctx.strokeStyle = gradient(ctx,y,y+220,['#fff6f4','#ffede7','#dba99f']);
            ctx.stroke();
            ctx.restore();
            return;
        }
        ctx.translate(x,y);
        ctx.rotate(side*(.12+.27*lift+wave*.46));
        const wool = gradient(ctx,-56,59,['#fffefb','#fcf3ee','#ffe9df','#e3b7a7']);
        oval(ctx,0,0,77,59,'#924f39');
        oval(ctx,0,-3,72,56,wool);
        for(let i=-1;i<=1;i++) {
            const dy=(30-83*lift)+(i===0?4:-3)*(1-2*lift);
            oval(ctx,i*40,dy+2,27,28,'#aa705b');
            oval(ctx,i*40,dy,26,27,gradient(ctx,dy-24,dy+24,['#fffdf8','#ffdfd5']));
            ctx.globalAlpha = smooth((lift-.55)/.35);
            oval(ctx,i*40,dy+4,12,13,'#ef998d');
            ctx.globalAlpha = 1;
        }
        ctx.globalAlpha = smooth((lift-.55)/.35);
        oval(ctx,0,5,36,27,'#fc9e95');
        ctx.restore();
    }

    function cheer(ctx,t) {
        for(let i=0;i<12;i++) {
            const p = (t-.17-(i%4)*.08)/1.12;
            if(p<=0 || p>=1) continue;
            const a = i*2.4;
            ctx.save();
            ctx.translate(530+cos(a)*(324+112*p),250+sin(a)*310-450*p+230*p*p);
            ctx.rotate(a+p*2.9);
            ctx.scale(1,1.17);
            const radius = (i%2 ? 32 : 47)*sin(p*PI);
            ctx.beginPath();
            for(let j=0;j<10;j++) {
                const r = j%2 ? radius*.46 : radius;
                ctx.lineTo(cos(j*PI/5)*r,sin(j*PI/5)*r);
            }
            ctx.closePath();
            ctx.fillStyle = i%3 ? '#ffe64b' : '#fffbe2';
            ctx.strokeStyle = '#f68a12';
            ctx.lineWidth = radius*.13;
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }
    }
    function draw(actor,seconds,t) {
        const {ctx,source,scarf} = actor;
        const phase = seconds%9;
        const glance = windowed(phase,1,2.7,.32)-windowed(phase,3.35,5.2,.37)+.55*windowed(phase,6.23,8.5,.5);
        const up = windowed(phase,3.7,4.94,.4)+.82*windowed(phase,6.4,8.2,.4);
        const blink = [.61,2.97,5.6,5.98,8.62].reduce((v,b)=>Math.max(v,windowed(phase,b,b+.21,.09)),0);
        const bounce = (start,duration) => {
            const p=(t-start)/duration;
            return p>0 && p<1 ? 4*p*(1-p) : 0;
        };
        const jump = -28*bounce(0,.16)+136*bounce(.16,.7)+64*bounce(.86,.49);
        const lift = windowed(t,.08,1.48,.26);
        const happy = windowed(t,0,1.62,.18);
        const yaw = glance*(1-happy);
        ctx.clearRect(-margin,-above,width+margin*2,height+above);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (t>0 && t<1.75) cheer(ctx,t);
        ctx.beginPath();
        ctx.moveTo(364,650);
        ctx.bezierCurveTo(379,406-jump,718,406-jump,745,650);
        ctx.fillStyle = gradient(ctx,490-jump,638,['#e0b3a0','#fff8ef','#efcdbe']);
        ctx.fill();
        // The front rim hides the baked-in paws when the rabbit springs up.
        part(ctx,source,'basket');
        ctx.fillStyle = gradient(ctx,616,700,['#a05123','#ffcf6b','#ae5925','#7c3616','#58200b']);
        ctx.fill(paths.rail);
        ctx.beginPath();
        ctx.moveTo(283,644);
        ctx.quadraticCurveTo(536,623,794,637);
        ctx.strokeStyle = '#ffdc8b';
        ctx.lineWidth = 6;
        ctx.stroke();
        for(const side of [-1,1]) paw(ctx,side,lift,lift*sin(14*t+side),jump,true);
        ctx.save();
        ctx.translate(0,-jump);
        ctx.save();
        ctx.translate(341,540);
        ctx.rotate(.061*sin(1.52*seconds)+.021*sin(2.81*seconds));
        ctx.translate(-341,-540);
        part(ctx,source,'tail');
        ctx.restore();
        ctx.fillStyle = scarf;
        ctx.fill(paths.collar);
        ctx.fillStyle = gradient(ctx,523,621,['#74320460','#ffecb04d','#ffffff2b','#94411973']);
        ctx.fill(paths.collar);
        ctx.save();
        ctx.translate(538+yaw*22,481+5*sin(2.7*seconds)-10*up);
        ctx.rotate(yaw*.107+.023*sin(seconds*1.8)+.09*lift*sin(t*11));
        ctx.translate(-538,-481);
        for (const side of [-1,1]) {
            const x = side<0 ? 421 : 630;
            ctx.save();
            ctx.translate(x,187);
            ctx.rotate(side*(.049*sin(3*seconds+side)-.12*up+.17*lift*cos(13*t)));
            ctx.translate(-x,-187);
            part(ctx,source,side<0?'leftEar':'rightEar');
            ctx.restore();
        }
        part(ctx,source,'head');
        muzzle(ctx,source,happy);
        const open = .9*(1-blink)*(1-happy);
        eye(ctx,455,333,1,yaw,-up,open);
        eye(ctx,680,313,.84,yaw,-up,open);
        ctx.restore();
        ctx.restore();
        for(const side of [-1,1]) paw(ctx,side,lift,lift*sin(14*t+side),jump,false);
    }

    function create(source) {
        const canvas = document.createElement('canvas');
        canvas.width = (width+2*margin)/3;
        canvas.height = (height+above)/3;
        canvas.className = 'pilot rabbit';
        canvas.setAttribute('aria-hidden','true');
        canvas.style.width = (50*canvas.width/source.width)+'%';
        canvas.style.height = (30.4*canvas.height/source.height)+'%';
        canvas.style.top = (67.4-30.4*above/height)+'%';
        canvas.style.setProperty('--centre',((543+margin)/(width+2*margin)*100)+'%');
        const ctx = canvas.getContext('2d');
        ctx.setTransform(1/3,0,0,1/3,margin/3,above/3);
        // Sample the actual custom scarf at its highlight and shaded folds.
        const pixels = source.getContext('2d').getImageData(50,157,1,36).data;
        const shades = [5,12,24,34].map(i=>'rgb('+pixels.slice(4*i,4*i+3).join(',')+')');
        return {ctx,source,scarf:gradient(ctx,530,637,shades)};
    }
    return {create,draw};
})();
