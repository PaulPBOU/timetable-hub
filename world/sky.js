(() => {
    'use strict';
    const halfCycle = 20 * 60 * 1000;
    const scenery = document.getElementById('scenery');
    const birds = document.getElementById('wildlife');
    const sun = document.getElementById('sun');
    const moon = document.getElementById('moon');
    const stars = document.getElementById('stars');
    const events = document.getElementById('wanderers');
    const status = document.getElementById('skyStatus');
    const skip = document.getElementById('switchSky');
    const range = (from,to) => from + (to-from)*Math.random();
    const smooth = t => t*t*(3-2*t);
    let start = Date.now();
    let isNight = false;
    let nextMeteor = 0;
    let nextDrift = 0;

    for (let n=0;n<165;n++) {
        const star = document.createElement('i');
        star.style.left = range(2,98)+'%';
        star.style.top = range(0,68)+'%';
        star.style.setProperty('--size',range(1, n<16 ? 3.4 : 2.2)+'px');
        if (n<16) {
            star.className = 'bright';
            star.style.animationDelay = -range(0,9)+'s';
        } else {
            star.style.opacity = range(.24,.87);
        }
        stars.append(star);
    }

    function event(kind,x,y,seconds,drift) {
        const el = document.createElement('i');
        el.className = kind;
        el.style.left = x+'%';
        el.style.top = y+'%';
        el.style.setProperty('--duration',seconds+'s');
        el.style.setProperty('--dx',drift+'vw');
        events.append(el);
        setTimeout(() => el.remove(),seconds*1000+250);
    }
    function randomDetails(now,night) {
        if (document.documentElement.classList.contains('still')) return;
        if (night>.9 && now>=nextMeteor) {
            event('meteor',range(37,96),range(1,22),1.75,0);
            nextMeteor = now + range(23,55)*1000;
        }
        if (now<nextDrift) return;
        if (night>.6) {
            event('firefly',range(2,98),range(78,101),range(6,11),range(-6,6));
            nextDrift = now+range(450,1200);
        } else if (night<.25) {
            const left = Math.random()<.7;
            event('seed',left ? range(-2,20) : range(78,99),range(79,102),
                range(8,15),left ? range(8,25) : -range(8,25));
            nextDrift = now+range(1700,5200);
        }
    }
    function orbit(body,t,opacity) {
        // A shallow arc above the hills, with a clear strip over the leader.
        const progress = Math.min(1,t);
        const edge = 2*progress-1;
        body.style.left = (9+progress*82)+'%';
        body.style.top = (5+edge*edge*(progress>.5 ? 38:17))+'%';
        body.style.opacity = opacity;
    }
    function update() {
        if (document.hidden) return;
        const now = Date.now();
        const phase = ((now-start) % (2*halfCycle) + 2*halfCycle) % (2*halfCycle);
        isNight = phase>=halfCycle;
        const t = (phase % halfCycle)/halfCycle;
        // Dusk and dawn each take the last 90 seconds of their half-cycle.
        const transition = smooth(Math.max(0,(t-.925)/.075));
        const night = isNight ? 1-transition : transition;
        scenery.style.setProperty('--night',night);
        scenery.style.setProperty('--sunset',4*night*(1-night));
        birds.night = night;
        orbit(sun,isNight ? 0 : t,1-night);
        orbit(moon,isNight ? t : 0,night);
        const title = isNight ? 'Night' : 'Daytime';
        if (status.textContent !== title) status.textContent = title;
        const label = isNight ? 'Skip to day' : 'Skip to night';
        if (skip.textContent !== label) skip.textContent = label;
        randomDetails(now,night);
    }
    skip.onclick = () => {
        start = Date.now() - (isNight ? 0 : halfCycle);
        events.replaceChildren();
        nextMeteor = Date.now()+6500;
        nextDrift = 0;
        update();
    };
    document.addEventListener('visibilitychange',update);
    update();
    setInterval(update,1000);
})();
