// Local soundscapes and action sounds share a context, with independent volume.
(() => {
    'use strict';

    let context, master, scene, effects, closeTimer;
    let generation = 0;
    let volume = 0.35;
    let effectVolume = 0.4;
    const random = (a, b) => a + Math.random() * (b - a);
    const hz = note => 440 * 2 ** ((note - 69) / 12);

    // Build a stereo bed once per scene. Raindrops are overlapping short noise
    // bursts in the buffer, so the rain needs no per-drop timers or audio nodes.
    function texture(ctx, rain) {
        const rate = ctx.sampleRate;
        const buffer = ctx.createBuffer(2, Math.round(rate * (rain ? 13.7 : 5.9)), rate);
        for (let channel = 0; channel < 2; channel++) {
            const data = buffer.getChannelData(channel);
            for (let i = 0; i < data.length; i++) data[i] = Math.random() - 0.5;
            if (!rain) continue;
            for (let drop = 0; drop < 1200; drop++) {
                const length = Math.floor(random(0.008, 0.065) * rate);
                const start = Math.floor(random(0, data.length - length));
                const level = random(0.15, 1.9);
                for (let n = 0; n < length; n++) {
                    const tail = 1 - n / length;
                    const env = Math.min(1, n / (0.001 * rate)) * tail * tail * tail;
                    data[start + n] += (Math.random() - 0.5) * env * level;
                }
            }
        }
        return buffer;
    }

    // Each phrase has a sustained voicing and two possible answers.
    const phrases = [
        [[50, 57, 64], [66, 69, 71, 69], [69, 66, 64]],
        [[47, 54, 62], [66, 64, 62], [71, 69, 66, 62]],
        [[43, 50, 59], [62, 64, 69], [59, 62, 64, 62]],
        [[45, 52, 59], [64, 66, 64], [69, 71, 76]],
        [[47, 54, 62], [74, 71, 69, 66], [66, 69, 74]],
        [[43, 50, 59], [69, 66, 64], [74, 71, 69, 62]],
        [[50, 57, 66], [62, 64, 66, 69], [66, 69, 64]],
        [[45, 52, 59], [64, 62], [69, 64, 62]]
    ];

    function soundscape(ctx, output, mode) {
        const mix = ctx.createGain();
        mix.gain.value = 0;
        mix.connect(output);
        const sources = new Set();
        function start(node, time, duration) {
            sources.add(node);
            node.onended = () => sources.delete(node);
            node.start(time);
            if (duration) node.stop(time + duration);
        }

        const rain = mode === 'rain';
        const noise = ctx.createBufferSource();
        noise.buffer = texture(ctx, rain);
        noise.loop = true;
        const low = ctx.createBiquadFilter();
        low.frequency.value = rain ? 3700 : 700;
        low.Q.value = -3;
        const high = ctx.createBiquadFilter();
        high.type = 'highpass';
        high.frequency.value = rain ? 240 : 110;
        high.Q.value = -3;
        const air = ctx.createGain();
        air.gain.value = { breeze: 0.9, music: 0.095, rain: 0.27 }[mode];
        noise.connect(low).connect(high).connect(air).connect(mix);
        start(noise, ctx.currentTime);

        // Two different slow cycles keep the air moving, even between notes.
        function drift(param, rate, depth) {
            const wave = ctx.createOscillator();
            const amount = ctx.createGain();
            amount.gain.value = depth;
            wave.frequency.value = rate;
            wave.connect(amount).connect(param);
            start(wave, ctx.currentTime);
        }
        drift(low.frequency, 0.046, rain ? 380 : 175);
        drift(air.gain, 0.079, air.gain.value * (rain ? 0.08 : 0.19));

        const keys = ctx.createPeriodicWave([0, 0, 0, 0, 0], [0, 1, 0.26, 0.09, 0.03]);
        const pad = ctx.createPeriodicWave([0, 0, 0, 0], [0, 1, 0.18, 0.045]);
        function tone(time, freq, peak, attack, duration, wave, pan = 0) {
            const osc = ctx.createOscillator();
            if (wave) osc.setPeriodicWave(wave);
            osc.frequency.value = freq;
            const envelope = ctx.createGain();
            const gain = envelope.gain;
            gain.setValueAtTime(0, time);
            gain.linearRampToValueAtTime(peak, time + attack);
            if (wave === pad) gain.linearRampToValueAtTime(peak * 0.72, time + 8.8);
            gain.exponentialRampToValueAtTime(0.00001, time + duration);
            const space = ctx.createStereoPanner();
            space.pan.value = pan;
            osc.connect(envelope).connect(space).connect(mix);
            start(osc, time, duration);
            return osc.frequency;
        }

        let bar = 0;
        function music(time) {
            const [chord, a, b] = phrases[bar++ % phrases.length];
            chord.forEach((note, i) => {
                const side = (i - 1) * 0.35;
                const freq = hz(note);
                tone(time, freq, 0.048, 3.8, 19, pad, side);
                tone(time, freq * 1.002, 0.028, 4.3, 20, pad, -side);
            });
            const melody = Math.random() < 0.5 ? a : b;
            const beats = melody.length === 4 ? [0, 2, 3, 5] : [0, 2, 4.5];
            melody.forEach((note, i) => {
                const when = time + 0.42 + beats[i] * 1.2;
                const pan = random(-0.32, 0.32);
                tone(when, hz(note), random(0.08, 0.12), 0.062, 5.7, keys, pan);
                tone(when + 0.55, hz(note), 0.023, 0.16, 6, keys, -pan);
            });
            return 9.6;
        }

        function birds(time) {
            const pan = random(-0.65, 0.65);
            const base = random(1300, 1700);
            for (const offset of [0, 0.27, 0.68]) {
                const t = time + offset;
                const pitch = tone(t, base, random(0.006, 0.012), 0.055, 0.32, null, pan);
                pitch.setValueAtTime(base, t);
                pitch.exponentialRampToValueAtTime(base * random(1.12, 1.32), t + 0.075);
                pitch.exponentialRampToValueAtTime(base * 0.9, t + 0.22);
            }
            return random(16, 39);
        }

        mix.gain.setTargetAtTime(1, ctx.currentTime, 0.55);
        let timer;
        if (!rain) {
            const phrase = mode === 'music' ? music : birds;
            let next = ctx.currentTime + (mode === 'music' ? 0.05 : 5);
            function schedule() {
                const now = ctx.currentTime;
                if (next < now + 2) {
                    next = Math.max(next, now + 0.03);
                    next += phrase(next);
                }
            }
            schedule();
            timer = setInterval(schedule, 800);
        }
        return {
            mode,
            fade() {
                clearInterval(timer);
                const now = ctx.currentTime;
                mix.gain.setTargetAtTime(0, now, 0.14);
                for (const source of sources) source.stop(now + 0.95);
            }
        };
    }

    function setVolume(value) {
        if (Number.isFinite(value)) volume = Math.max(0, Math.min(1, value));
        if (master) master.gain.setTargetAtTime(volume, context.currentTime, 0.035);
    }

    function audio() {
        if (!context || context.state==='closed') {
            const Audio = window.AudioContext || window.webkitAudioContext;
            context = new Audio({latencyHint:'interactive'});
            master = context.createGain();
            master.gain.value = volume;
            master.connect(context.destination);
            effects = null;
        }
        return context;
    }

    function release() {
        clearTimeout(closeTimer);
        context?.close().catch(() => {});
        context = master = effects = null;
    }
    // Remain ready for consecutive taps and delayed moves, then release the
    // audio device in a quiet classroom. Playing ambience owns it until paused.
    function idle() {
        clearTimeout(closeTimer);
        if (context && !scene) closeTimer = setTimeout(release,15000);
    }
    function setEffects(value) {
        if (!Number.isFinite(value)) return;
        effectVolume = Math.max(0,Math.min(value,1));
        effects?.setVolume(effectVolume);
    }
    async function effect(name,progress=0) {
        if (!effectVolume || document.hidden) return;
        try {
            const ctx = audio();
            idle();
            if (ctx.state!=='running') {
                const tapped = performance.now();
                await ctx.resume();
                if (ctx!==context || performance.now()-tapped>300 || !effectVolume || document.hidden) return;
            }
            effects ??= createSkyEffects(ctx,effectVolume);
            effects.play(name,progress);
        } catch {
            // Audio may be blocked on the board. All classroom actions still work.
        }
    }

    function pause() {
        generation++;
        scene?.fade();
        scene = null;
        idle();
    }

    async function play(mode = 'music', value = volume) {
        if (!['breeze', 'rain', 'music'].includes(mode)) return false;
        const request = ++generation;
        clearTimeout(closeTimer);
        let timeout;
        try {
            audio();
            setVolume(value);
            if (context.state !== 'running') {
                // Some browsers leave resume() pending when playback is blocked.
                await Promise.race([
                    context.resume(),
                    new Promise(resolve => { timeout = setTimeout(resolve, 2000); })
                ]);
            }
            if (request !== generation) return false;
            if (context.state !== 'running') {
                pause();
                return false;
            }
            if (scene?.mode !== mode) {
                scene?.fade();
                scene = soundscape(context, master, mode);
            }
            clearTimeout(closeTimer);
            return true;
        } catch {
            if (request === generation) pause();
            return false;
        } finally {
            clearTimeout(timeout);
        }
    }

    document.addEventListener('visibilitychange',() => {
        if (document.hidden) effects?.silence();
    });
    function shutdown() {
        pause();
        release();
    }
    window.SkyAmbience = {play,pause,setVolume,effect,setEffects,shutdown};
})();
