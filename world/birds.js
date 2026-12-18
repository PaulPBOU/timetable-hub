// Swallows fly on a transparent plane behind the balloons.
(() => {
    'use strict';
    const canvas = document.getElementById('wildlife');
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    const { sin, cos, PI } = Math;
    const random = (min, max) => min + Math.random() * (max - min);
    const clamp = n => Math.max(0, Math.min(1, n));
    const ease = n => n * n * (3 - 2 * n);
    let width, height, unit;

    function fill(colour, path) {
        ctx.fillStyle = colour;
        if (path) ctx.fill(path);
        else ctx.fill();
    }

    // Side profile in local coordinates, head to the right.
    const plumage = [
        ['#0a2047', 'M-17 1 Q-9 -3 4 -5 C10 -11 17 -9 18 -4 L23 -3 L17 -1 C11 9 0 7 -17 1'],
        ['#214b85', 'M-15 1 Q-2 -5 5 -4 Q10 -9 15 -7 Q10 -7 8 -3 Z'],
        ['#ffdeb3', 'M-13 1 Q-1 3 9 -2 L14 2 C7 8 -1 6 -13 1'],
        ['#fffbe2', 'M-11 2 Q-3 4 9 2 L10 4 Q3 7 -11 2'],
        ['#e84f23', 'M7 -2 Q12 -1 17 -2 Q16 1 12 3 Q9 3 7 -2'],
        ['#ff9854', 'M12 1 L16 -1 Q15 2 12 2 Z M13 -8 Q17 -7 18 -4 L16 -5 Z'],
        ['#040e24', 'M18 -4 L23 -3 L17 -2 Z M15 -5 a1.5 1.5 0 1 1 -3 0 a1.5 1.5 0 1 1 3 0'],
        ['#fff', 'M14.5 -5.6 a.6 .6 0 1 1 -1.2 0 a.6 .6 0 1 1 1.2 0']
    ].map(([colour, outline]) => [colour, new Path2D(outline)]);

    // Each segment pivots at the previous joint. During recovery the wrist
    // folds back and the long primaries lag behind the shoulder.
    function wing(side, phase, beat, bank, yaw) {
        const near = side === 1;
        const fold = Math.max(0, cos(phase)) * beat;
        const joint = ([x, y], reach, sweep, angle) => {
            const tilt = angle - bank * side;
            return [x + sweep - yaw * side * reach * cos(tilt), y - reach * sin(tilt)];
        };
        const shoulder = [4, -1 + side * 1.5];
        const elbow = joint(shoulder, 8, -1, 0.19 + beat * sin(phase));
        const wrist = joint(elbow, 11, 3 - 5 * fold, 0.1 + beat * sin(phase - 0.38));
        const hand = (reach, sweep) => joint(wrist, reach - 5 * fold,
            sweep - 7 * fold, 0.03 + 1.08 * beat * sin(phase - 0.8));
        const tip = hand(24, -22);
        const edge = hand(16, -4);
        const root = [-10, shoulder[1] + 1];
        ctx.beginPath();
        ctx.moveTo(...shoulder);
        ctx.quadraticCurveTo(elbow[0] + 6, elbow[1], ...wrist);
        ctx.quadraticCurveTo(...edge, ...tip);
        // Separate tapered flight feathers on the trailing edge.
        for (let i = 0; i < 4; i++) {
            const end = hand(21 - i * 3, -22 + i * 1.8);
            ctx.lineTo(end[0] + 3, end[1] + 0.18 * (wrist[1] - end[1]));
            ctx.lineTo(...end);
        }
        ctx.quadraticCurveTo(wrist[0] - 13, wrist[1], ...root);
        fill(near ? '#102753' : '#163562');

        ctx.beginPath();
        ctx.moveTo(...shoulder);
        ctx.quadraticCurveTo(elbow[0] + 5, elbow[1], ...wrist);
        ctx.quadraticCurveTo(...edge, ...tip);
        ctx.quadraticCurveTo(wrist[0] - 8, wrist[1], -5, shoulder[1]);
        fill(near ? '#245996' : '#3176af');

        ctx.beginPath();
        ctx.moveTo(...wrist);
        ctx.quadraticCurveTo(...edge, ...tip);
        ctx.quadraticCurveTo(edge[0] - 3, edge[1], ...wrist);
        fill('#78c9ee');
    }

    function swallow(phase, beat, bank, yaw, fan) {
        ctx.beginPath();
        ctx.moveTo(-7, 1);
        ctx.quadraticCurveTo(-24, -2, -36, -fan);
        ctx.quadraticCurveTo(-29, 0, -20, 1);
        ctx.quadraticCurveTo(-29, 5, -38, fan + 3);
        ctx.lineTo(-9, 3);
        fill('#0c2145');
        ctx.beginPath();
        ctx.moveTo(-12, 2);
        ctx.lineTo(-34, fan + 2);
        ctx.lineTo(-17, 2);
        fill('#3172a6');
        wing(-1, phase, beat, bank, yaw);
        for (const [colour, path] of plumage) fill(colour, path);
        wing(1, phase, beat, bank, yaw);
    }

    // Different passage lengths produce parallax. Only the opening composition
    // is fixed. Each returning flock gets a new route, spacing and glide rhythm.
    const groups = [
        { size: 0.47, age: 9.5, span: 25, level: 0.16, dir: -1, count: 4 },
        { size: 0.97, age: 5.1, span: 17, level: 0.31, dir: 1, count: 3 },
        { size: 1.43, age: -11, span: 11, level: 0.49, dir: -1, count: 2 }
    ];
    function formation(group, initial) {
        group.curve = initial ? 0 : random(0, 2 * PI);
        group.slope = initial ? 0 : random(-0.14, 0.14);
        group.birds = Array.from({ length: group.count }, (_, i) => ({
            seed: initial ? i * 2.7 : random(0, 6.28),
            delay: i * random(1, 1.27),
            side: (i % 2 ? 1 : -1) * Math.ceil(i / 2),
            scale: i ? random(0.75, 0.96) : 1,
            rate: random(2.4, 3.25)
        }));
    }
    for (const group of groups) formation(group, true);

    function fly(group, bird, light) {
        const { age, level, slope, span, dir, size } = group;
        const t = age - bird.delay;
        const progress = t / span - 0.09;
        if (progress < -0.15 || progress > 1.15) return;
        const arc = 7.3 * progress + group.curve;
        const drift = t * 0.89 + bird.seed;
        const scale = unit * size * bird.scale * (1 + 0.14 * sin(arc - 0.9));
        const x = (dir > 0 ? progress : 1 - progress) * width + dir * 14 * scale * sin(drift);
        const y = (level + slope * (progress - 0.5) + 0.07 * sin(arc)
            + 0.017 * sin(2.7 * arc) + 0.014 * sin(drift)) * height + bird.side * 61 * scale;
        const tangent = slope + 0.511 * cos(arc) + 0.335 * cos(2.7 * arc)
            + 0.0125 * span * cos(drift);
        const phase = 2 * PI * t * bird.rate + bird.seed;
        const beat = ease(clamp(0.3 + 2 * sin(1.14 * t + bird.seed)));
        const bank = 0.53 + 0.3 * sin(arc + 1) + 0.09 * sin(drift);
        ctx.save();
        ctx.globalAlpha = light * Math.min(1, 0.44 + 0.58 * size);
        ctx.translate(x, y + 1.4 * scale * beat * sin(phase));
        ctx.scale(scale * dir, scale);
        ctx.rotate(0.78 * Math.atan(tangent * height / width));
        swallow(phase, beat, bank, 0.31 + 0.17 * cos(arc), 6 + 2 * sin(drift));
        ctx.restore();
    }

    let last = 0, frame, previousLight;
    function draw(now) {
        frame = requestAnimationFrame(draw);
        if (last && now - last < 32) return;
        const delta = last ? Math.min((now - last) / 1000, 0.12) : 0;
        last = now;
        const still = document.documentElement.classList.contains('still');
        const light = 1 - ease(clamp((Number(canvas.night) || 0) * 1.25));
        if (light === previousLight && (still || !light)) return;
        previousLight = light;
        ctx.clearRect(0, 0, width, height);
        if (!light) return;
        for (const group of groups) {
            if (!still) group.age += delta;
            if (group.age > group.span * 1.24 + group.count * 1.27) {
                group.dir = Math.random() < 0.5 ? -1 : 1;
                group.level = random(0.21, 0.6);
                group.age = group.size > 1 ? -random(23, 52) : -random(1, 8);
                formation(group, false);
            }
            for (const bird of group.birds) fly(group, bird, light);
        }
    }

    function resize() {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        const dpr = Math.min(devicePixelRatio, 2, 2560 / Math.max(width, height));
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        unit = Math.max(0.48, Math.min(width / 1350, height / 775));
        previousLight = undefined;
    }
    resize();
    new ResizeObserver(resize).observe(canvas);
    function visibility() {
        cancelAnimationFrame(frame);
        last = 0;
        if (!document.hidden) frame = requestAnimationFrame(draw);
    }
    document.addEventListener('visibilitychange', visibility);
    visibility();
})();
