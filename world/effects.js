// Short, locally synthesised cues. Render a sound once, then replay the buffer.
// The pitched accents use the same D major notes as the cloud music.
window.createSkyEffects = (ctx, volume) => {
    'use strict';
    const output = ctx.createGain();
    output.gain.value = volume;
    output.connect(ctx.destination);
    const cache = new Map();
    const voices = new Map();
    const rate = 24000;
    const tau = 2*Math.PI;

    function compose(name) {
        const samples = new Float32Array(rate*2);
        let end = 0;
        // A soft mallet strike. The brighter partials fade faster than the body.
        function note(at, key, duration, level, bend=0) {
            const start = Math.round(rate*at);
            const length = Math.round(rate*duration);
            const step = tau*440*2**((key-69)/12)/rate;
            let phase = 0;
            for (let i=0;i<length;i++) {
                const t = i/length;
                phase += step*(1+bend*(1-t)**3);
                const env = Math.min(1,i/105)*(1-t)**3;
                const body = Math.sin(phase) + .25*env*Math.sin(2.003*phase);
                const sparkle = .14*env*env*Math.sin(3.98*phase);
                samples[start+i] += level*env*(body+sparkle);
            }
            end = Math.max(end,start+length);
        }
        // Moving a band of filtered noise gives the flight a soft gust of air.
        function breeze(at, duration, up=true, level=.18) {
            const start = Math.round(rate*at);
            const length = Math.round(rate*duration);
            let fast=0, slow=0, air=0;
            for (let i=0;i<length;i++) {
                const t = i/length;
                const band = .08+.32*(up ? t : 1-t);
                fast += band*(Math.random()*2-1-fast);
                slow += band*.46*(fast-slow);
                air += band*(fast-slow-air);
                samples[start+i] += level*air*Math.sin(Math.PI*t)**2;
            }
            end = Math.max(end,start+length);
        }
        function bells(keys,at,spacing,level) {
            keys.forEach((key,i) => note(at+i*spacing,key,.45+i*.045,level));
        }
        switch (name) {
            case 'plus':
                note(0,74,.27,.22,-.17);
                note(.055,81,.33,.13);
                break;
            case 'bonus':
                bells([74,78,81],0,.066,.19);
                note(.145,86,.48,.055);
                break;
            case 'minus':
                note(0,62,.32,.2,.35);
                break;
            // The pilot's hop starts about 830 ms into the glide.
            case 'rise':
                breeze(0,.85);
                bells([69,74,78],.48,.145,.145);
                break;
            case 'first':
                breeze(0,.83);
                bells([66,69,74,81],.36,.15,.165);
                note(.81,78,.95,.11);
                note(.82,62,1,.15);
                break;
            case 'fall':
                breeze(0,.76,false);
                note(.4,69,.38,.11);
                note(.6,66,.48,.1);
                break;
            case 'launch':
                breeze(0,1.1);
                bells([62,66,69,74],.06,.16,.14);
                note(.93,81,.68,.1);
                break;
            case 'save': bells([69,74],0,.105,.13); break;
            case 'shuffle': bells([66,74,71,78],0,.06,.105); break;
            case 'day': bells([69,74,78],0,.14,.11); break;
            case 'night': bells([81,76,74],0,.16,.095); break;
            case 'logo': bells([74,81],0,.068,.1); break;
            case 'pilot': note(0,71,.23,.15,-.38); break;
            case 'colour': note(0,76,.15,.1,-.25); break;
            case 'fabric': breeze(0,.16,true,.09); note(0,66,.14,.1); break;
            case 'open': note(0,69,.19,.13,-.45); break;
            case 'close': note(0,62,.16,.115,.33); break;
            case 'undo': note(0,66,.21,.12,.5); break;
            case 'key': note(0,62,.066,.075,.1); break;
            case 'count': note(0,64,.095,.085); break;
            case 'tap': note(0,69,.105,.095,.1); break;
            case 'alert': note(0,59,.21,.12); note(.11,62,.23,.085); break;
            default: return;
        }
        // Give the bells a little room to ring without prolonging button taps.
        if (end>.3*rate) {
            for (let i=end-1;i>=0;i--) {
                samples[i+973] += samples[i]*.12;
                samples[i+1703] += samples[i]*.085;
                samples[i+2767] += samples[i]*.047;
            }
            end += 2767;
        }
        const buffer = ctx.createBuffer(1,end,rate);
        buffer.copyToChannel(samples.subarray(0,end),0);
        return buffer;
    }

    // Only the latest sound in each group rings out. A rapid run of taps can
    // still be heard individually without a pile-up of overlapping chords.
    function fade(voice) {
        if (!voice) return;
        const now = ctx.currentTime;
        voice.gain.gain.setTargetAtTime(0,now,.008);
        voice.source.stop(now+.045);
    }
    function play(name,progress) {
        if (!cache.has(name)) cache.set(name,compose(name));
        const buffer = cache.get(name);
        if (!buffer) return;
        const group = ['plus','bonus','minus','count'].includes(name) ? 'points'
            : ['rise','first','fall','launch'].includes(name) ? 'flight' : 'controls';
        fade(voices.get(group));
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = buffer;
        if (name==='count') source.playbackRate.value = 4**progress;
        source.connect(gain).connect(output);
        voices.set(group,{source,gain});
        source.onended = () => {
            if (voices.get(group)?.source===source) voices.delete(group);
            source.disconnect();
            gain.disconnect();
        };
        source.start();
    }
    function silence() {
        voices.forEach(fade);
        voices.clear();
    }
    function setVolume(value) {
        if (!value) silence();
        output.gain.setTargetAtTime(value,ctx.currentTime,.012);
    }
    return {play,setVolume,silence};
};
