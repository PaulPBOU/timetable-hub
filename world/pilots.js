// All live balloons share one clock. The creator preview gets the same
// poses, while the small option icons stay static.
window.Pilots = (() => {
    'use strict';
    const actors=new Map(), designs=new Map();
    const {sin,cos,PI}=Math;
    const {shade,oval,eye}=PilotArt;
    const still=()=>document.documentElement.classList.contains('still');
    const clamp=x=>Math.max(0,Math.min(1,x));
    const ease=x=>clamp(x)**2*(3-2*clamp(x));
    const pulse=(t,start,end,fade)=>ease((t-start)/fade)*ease((end-t)/fade);

    // All distances are in source pixels. Paw offsets are measured away
    // from the chest, so the same choreography can also bring paws together.
    function gesture(name,t) {
        const lift=pulse(t,.075,1.55,.29);
        const hop=(start,length)=>{
            const f=clamp((t-start)/length);
            return 4*f*(1-f);
        };
        const sway=sin((t-.2)*PI*2), beat=sin((t-.14)*PI*4);
        let jump=0, roll=0, turn=0, flap=0;
        let left=[0,0], right=left;
        switch(name) {
        case 'owl': // unfurl, then flap twice
            jump=hop(.14,1.2)*27;
            left=right=[46,37+22*beat]; roll=.14*sway; break;
        case 'redPanda': // high waving paw
            jump=31*hop(.13,.64)+16*hop(.77,.44);
            right=[45+beat*16,82+8*sway]; left=[12,11]; roll=-.16; break;
        case 'frog': // one tall spring with a small landing hop
            jump=69*hop(.19,.75)+18*hop(.94,.38);
            left=right=[49,65+12*sway]; break;
        case 'otter': // two claps
            jump=18*hop(.14,1.2);
            left=right=[-11-19*(1+beat)/2,25+4*beat]; roll=-.08*beat; break;
        case 'dragon': // beat wings to take off
            jump=43*hop(.09,1.34)+6*beat*lift;
            left=right=[35,20]; flap=.35*beat; roll=.09*sway; break;
        case 'polarBear': // arms open for a hug
            jump=26*hop(.12,1.2);
            left=right=[42+8*sway,58]; roll=.13; break;
        case 'penguin': // waddle from one foot to the other
            jump=17*Math.abs(sway)*lift;
            turn=14*sway; roll=.23*sway;
            left=[29,31+28*sway]; right=[29,31-28*sway]; break;
        case 'cat': // beckon with the left paw
            jump=14*hop(.14,1.22); roll=.16;
            left=[38,50+21*beat]; right=[0,0]; break;
        case 'husky': // lift the muzzle for a howl
            jump=32*hop(.13,1.3); roll=-.21; turn=-10;
            left=[24,15]; right=[7,4]; break;
        case 'tiger': // alternating paw punches
            jump=20*hop(.19,.53)+20*hop(.72,.53);
            left=[42,43+31*sway]; right=[42,43-31*sway]; roll=.11*sway; break;
        case 'panda': // rock and tuck paws into chest
            jump=17*hop(.15,1.17); turn=-12*sway; roll=-.17*sway;
            left=right=[-20,19]; break;
        case 'axolotl': // bob like a swimmer, fan the gills
            jump=26*hop(.1,1.3)+lift*6*beat; flap=.15*beat;
            left=right=[37+13*beat,27]; roll=.1*sway; break;
        case 'retriever': // three excited bounds, floppy ears
            jump=44*hop(.12,.51)+30*hop(.63,.43)+13*hop(1.06,.32);
            left=right=[23,25]; flap=.39*beat; roll=.12*sway; break;
        case 'koala': // tilt into a cuddle, ears twitch
            jump=14*hop(.12,1.23); roll=-.24; flap=.09*beat;
            left=[-14,23]; right=[-27,28]; break;
        case 'triceratops': // dip the horns, then lift them proudly
            jump=28*hop(.26,.65)+20*hop(.91,.51); roll=.14*beat;
            left=[24,16]; right=[34,47]; turn=7*sway; break;
        }
        return {lift,jump:jump-8*hop(0,.2),roll:roll*lift,turn:turn*lift,flap:flap*lift,left,right};
    }

    // Keep the arm attached to the shoulder as a paw leaves the rail.
    function limb(ctx,d,paw,side,g,x,front) {
        const offset=side<0 ? g.left : g.right;
        const reach=offset[0]*g.lift;
        const px=paw.x+side*reach+g.turn;
        const py=paw.y-g.jump-offset[1]*g.lift;
        if (!front) {
            ctx.beginPath();
            ctx.moveTo(x+side*42+g.turn,190-g.jump);
            ctx.quadraticCurveTo(px-side*5,py+32*g.lift,px,py);
            ctx.lineWidth=37;
            ctx.strokeStyle='#763d31';
            ctx.stroke();
            ctx.lineWidth=34;
            ctx.strokeStyle=d.glove||d.coat;
            ctx.stroke();
            ctx.strokeStyle=shade(ctx,py-10,py+52,'#ffeac154','#f2b67506','#6722154f');
            ctx.stroke();
        } else {
            const img=paw.image;
            ctx.save();
            ctx.translate(px,py);
            ctx.rotate(side*reach*.011);
            ctx.drawImage(img,-img.width/2,-img.height/2);
            ctx.restore();
        }
    }

    function neck(ctx,art,s,x) {
        const y=art.d.rim[2]-22;
        ctx.save();
        ctx.translate(113,y);
        ctx.rotate(.061*sin(1.52*s)+.021*sin(2.81*s));
        ctx.drawImage(art.tail,-113,-y);
        ctx.restore();
        ctx.save();
        ctx.translate(x,y);
        ctx.beginPath();
        ctx.moveTo(-79,-1);
        ctx.bezierCurveTo(-56,-43,5,-7,54,-29);
        ctx.quadraticCurveTo(79,-34,79,-7);
        ctx.bezierCurveTo(78,9,45,4,16,17);
        ctx.bezierCurveTo(-11,30,-41,-10,-69,7);
        ctx.quadraticCurveTo(-89,11,-79,-1);
        ctx.fillStyle=shade(ctx,-24,18,...art.scarf);
        ctx.lineWidth=2;
        ctx.strokeStyle=art.scarf[0];
        ctx.fill();
        ctx.stroke();
        ctx.clip();
        ctx.fillStyle=shade(ctx,-24,18,'#26061783','#31082205','#45121835');
        ctx.fillRect(-90,-30,180,55);
        // A rolled hem catches light differently on the two folds.
        for(let i=0;i<3;i++) {
            ctx.beginPath();
            ctx.moveTo(-82,1);
            ctx.bezierCurveTo(-51,-29,-21,19,9,11);
            ctx.bezierCurveTo(38,5,64,-12,82,-7);
            ctx.globalAlpha=[.46,.82,.49][i];
            ctx.lineWidth=[13,8,2][i];
            ctx.strokeStyle=art.scarf[[0,1,2][i]];
            ctx.stroke();
            ctx.translate(0,-2);
        }
        ctx.restore();
    }

    const resting={lift:0,jump:0,roll:0,turn:0,flap:0,left:[0,0],right:[0,0]};
    function draw(actor,s,t) {
        if (actor.index===3) return Rabbit.draw(actor,s,t);
        const {ctx,art,index,canvas}=actor;
        const {d,head,idle,rail,paws,wings}=art;
        const x=(paws[0].x+paws[1].x)/2;
        const g=t>0 && t<1.75 ? gesture(d.name,t) : resting;
        const happy=pulse(t,0,1.64,.16);
        const phase=s%10;
        const glance=(pulse(phase,1.17,2.9,.37)-pulse(phase,3.7,5.87,.36)+.65*pulse(phase,7.2,9.46,.53))*(1-happy);
        const up=pulse(phase,4.21,5.67,.48)+.8*pulse(phase,7.26,9.32,.45);
        const blink=Math.max(...[.66,3.2,6.1,6.47,9.53].map(b=>pulse(phase,b,b+.215,.092)));
        ctx.clearRect(-48,-100,canvas.width,canvas.height);
        if(t>0 && t<1.7) drawCheers(ctx,index,x,92,t);
        const y=d.rim[2]+6;
        ctx.fillStyle=d.coat;
        ctx.beginPath();
        ctx.moveTo(x-75,y);
        ctx.bezierCurveTo(x-74,106-g.jump,x+74,106-g.jump,x+75,y);
        ctx.fill();
        ctx.save();
        ctx.clip();
        oval(ctx,x,y-14-g.jump*.5,49,20+g.jump*.5,d.belly||d.fur[1]);
        const glow=ctx.createRadialGradient(x+4,y-16,21,x,y-27,83);
        glow.addColorStop(0,'#fff5dd35');
        glow.addColorStop(1,'#5416286b');
        ctx.fillStyle=glow;
        ctx.fillRect(x-80,y-144,160,150);
        ctx.restore();
        ctx.drawImage(rail,0,0);
        for(let i=0;i<2;i++) limb(ctx,d,paws[i],i*2-1,g,x,false);
        ctx.save();
        ctx.translate(g.turn,-g.jump);
        neck(ctx,art,s,x);
        ctx.translate(x+6*glance,150+1.8*sin(2.4*s)-3*up);
        ctx.rotate(g.roll+glance*(index===0 ? .135 : .085)+.018*sin(s*1.91));
        ctx.translate(-x,-150);
        if(wings) for(let i=0;i<2;i++) {
            const pivot=x+(i*2-1)*84;
            ctx.save();
            ctx.translate(pivot,96);
            ctx.rotate((i*2-1)*(g.flap+.039*sin(s*2.65+i)));
            ctx.drawImage(wings[i],-pivot+(i===0?4:-4),-96);
            ctx.restore();
        }
        if (happy<1) {
            ctx.drawImage(idle,0,0);
            const eyes=d.eyes;
            for (const k of [0,3]) eye(ctx,d,eyes[k],eyes[k+1],eyes[k+2],glance,up,(1-blink)*(1-happy));
        }
        if (happy) {
            ctx.globalAlpha=happy;
            ctx.drawImage(head,0,0);
        }
        ctx.restore();
        for(let i=0;i<2;i++) limb(ctx,d,paws[i],i*2-1,g,x,true);
    }

    let frame=0;
    function wake() {
        if(!frame && actors.size && !document.hidden) frame=requestAnimationFrame(tick);
    }
    function tick(now) {
        frame=0;
        const paused=still();
        for(const [canvas,actor] of actors) {
            if(!canvas.isConnected || (actor.preview && !canvas.closest('dialog[open]'))) {
                actors.delete(canvas);
                continue;
            }
            if(paused) {
                if(!actor.paused) {
                    actor.start=null;
                    draw(actor,0,-1);
                    actor.paused=true;
                }
                continue;
            }
            actor.paused=false;
            const t=actor.start===null ? -1 : (now-actor.start)/1000;
            // Stagger larger classes across frames, keeping cheers smooth.
            if(now-actor.last < (actors.size>15 && t<0 && !actor.preview ? 54 : 31)) continue;
            if(t>1.8) actor.start=null;
            actor.last=now;
            draw(actor,(now-actor.born)/1000*actor.speed+actor.offset,t);
        }
        if(!paused) wake();
    }
    document.addEventListener('visibilitychange',wake);
    new MutationObserver(wake).observe(document.documentElement,{attributeFilter:['class']});
    // Static mode does not tick, so also prune any replaced previews on close.
    document.addEventListener('close',wake,true);

    function create(source,index,preview=false) {
        let actor;
        if(index===3) {
            actor=Rabbit.create(source);
        } else {
            const key=index+':'+source.dataset.scarf;
            if(!designs.has(key)) {
                if(designs.size>=36) designs.delete(designs.keys().next().value);
                designs.set(key,PilotArt.prepare(index,source));
            }
            const canvas=document.createElement('canvas');
            canvas.width=source.width+96;
            canvas.height=source.height+100;
            canvas.className='pilot';
            canvas.setAttribute('aria-hidden','true');
            const centre=parseFloat(source.style.getPropertyValue('--centre'))/100*source.width;
            canvas.style.setProperty('--centre',((centre+48)/canvas.width*100)+'%');
            canvas.style.width=50*canvas.width/source.width+'%';
            canvas.style.height=30.4*canvas.height/source.height+'%';
            canvas.style.top=67.4-3040/source.height+'%';
            const ctx=canvas.getContext('2d');
            ctx.translate(48,100);
            ctx.lineJoin=ctx.lineCap='round';
            actor={ctx,art:designs.get(key)};
        }
        const canvas=actor.ctx.canvas;
        const born=performance.now();
        Object.assign(actor,{canvas,index,preview,born,last:born-Math.random()*60,start:null,paused:still(),
            speed:.94+Math.random()*.12,offset:preview ? 0 : Math.random()*9});
        actors.set(canvas,actor);
        draw(actor,still()?0:actor.offset,-1);
        wake();
        return canvas;
    }
    // The glide lasts 1.35 seconds. Start early enough for the first
    // hop to peak at the destination. A stationary preview can start now.
    function celebrate(canvas,delay=830) {
        const actor=actors.get(canvas);
        if(actor && !still()) actor.start=performance.now()+delay;
    }
    return {create,celebrate};
})();
