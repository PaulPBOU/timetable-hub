// The hoop and mast stay in the painted scene. These are the upper and lower
// ends of each curved fabric seam, in the same coordinates as the scenery.
(() => {
    'use strict';
    const seams = [
        [112, 633.4, 104.5, 672.5], [133.5, 642.2, 124, 675.5],
        [150.5, 652, 143.5, 681], [165, 662.3, 158.5, 685.5],
        [177.3, 669, 172.5, 687], [187, 673.5, 184.5, 685.5],
        [199, 678, 198, 688]
    ];
    const colours = [
        ['#fffef9', '#fff3ed', '#ffede1', '#d6bac7', '#debcb3', '#ffdb8e'],
        ['#ffd193', '#ff6352', '#f33b39', '#c51229', '#ad071c', '#ff3813'],
        ['#d3d6ff', '#848aca', '#6b67a4', '#554578', '#a26278', '#ffa164'],
        ['#de9ccd', '#7e184f', '#68123c', '#500326', '#8f001c', '#df1516']
    ];
    const patch = new Path2D('M116 633 C148 643 168 666 200 676 Q205 682 200 690 C177 685 172 696 138 681 L113 676Z');

    window.drawWindsock = function (ctx, seconds, night) {
        // Travelling ripples lag behind the gust at the open end. The weight
        // of the fabric is borne by the ring, leaving the narrow tip free.
        const points = seams.map(([x, y, bx, by], i) => {
            const u = i / (seams.length - 1);
            const wave = u * (6 * Math.sin(1.45 * seconds - 2.4 * u)
                + 3 * Math.sin(3.8 * seconds - 7 * u) + 2 * Math.sin(0.76 * seconds));
            const width = (by - y) * 0.23;
            x -= wave * 0.27;
            bx -= wave * 0.27;
            y += wave;
            by += wave;
            return { x, y, bx, by, turn: [x + width * 0.55, y + width, bx + width * 1.32, by - width] };
        });
        ctx.save();
        // Match the sliver of painted sky exposed by the lifting cloth.
        const sky = ctx.createLinearGradient(0, 635, 0, 690);
        const daySky = [[245,201,211], [202,197,233], [197,200,239], [179,208,245]];
        const darkSky = [[52,48,151], [40,48,155], [43,54,163], [41,65,176]];
        daySky.forEach((rgb, i) => {
            const tint = rgb.map((v, j) => Math.round(v + (darkSky[i][j] - v) * night));
            sky.addColorStop(i / 3, 'rgb(' + tint.join(',') + ')');
        });
        ctx.fillStyle = ctx.strokeStyle = sky;
        ctx.fill(patch);
        ctx.globalAlpha = 0.36;
        ctx.lineWidth = 3;
        ctx.stroke(patch);

        function fabric(palette, opacity) {
            ctx.globalAlpha = opacity;
            const highlight = new Path2D();
            highlight.moveTo(points[0].x, points[0].y);
            for (let i = 0; i < points.length - 1; i++) {
                const a = points[i], b = points[i + 1];
                const grad = ctx.createLinearGradient(a.x, a.y, a.bx, a.by);
                const shades = colours[palette + i % 2];
                [0, 0.13, 0.46, 0.53, 0.81, 1].forEach((stop, j) => grad.addColorStop(stop, shades[j]));
                ctx.fillStyle = ctx.strokeStyle = grad;
                ctx.lineWidth = 0.72;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                const prev = points[i - 1] || a, next = points[i + 2] || b;
                const edge = [a.x + (b.x - prev.x) / 6, a.y + (b.y - prev.y) / 6,
                    b.x - (next.x - a.x) / 6, b.y - (next.y - a.y) / 6, b.x, b.y];
                ctx.bezierCurveTo(...edge);
                highlight.bezierCurveTo(...edge);
                ctx.bezierCurveTo(...b.turn, b.bx, b.by);
                ctx.bezierCurveTo(b.bx - (next.bx - a.bx) / 6, b.by - (next.by - a.by) / 6,
                    a.bx + (b.bx - prev.bx) / 6, a.by + (b.by - prev.by) / 6, a.bx, a.by);
                ctx.bezierCurveTo(a.turn[2], a.turn[3], a.turn[0], a.turn[1], a.x, a.y);
                ctx.stroke();
                ctx.fill();
            }
            ctx.strokeStyle = palette ? '#c8c1ffcc' : '#fffadd';
            ctx.lineWidth = 1;
            ctx.stroke(highlight);
        }
        if (night < 1) fabric(0, 1);
        if (night) fabric(2, night);
        ctx.restore();
    };
})();
