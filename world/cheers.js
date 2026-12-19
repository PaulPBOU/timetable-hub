// A short arc of little keepsakes behind each pilot. Draw in sprite coordinates.
window.drawCheers = (() => {
    'use strict';
    // Compile the silhouettes and their highlights once, outside the frame loop.
    function icon(edge,fill,shape,highlight,light='#fff9d9') {
        return {edge,fill,path:new Path2D(shape),shine:new Path2D(highlight),light};
    }
    const star = icon('#d76a0a','#ffdc27','M0-15 5-5 15-4 8 4 9 13 0 9 -10 13 -8 3 -15-4 -5-5Z','M0-11 1-2 -10-3 -3-5Z');
    const moon = icon('#d8731d','#ffe55b','M7-14A15 15 0 1 0 13 8Q-8 9 7-14Z','M-1-10Q-16 0 -4 9Q-10 0 -1-10Z');
    const maple = icon('#b0391a','#ff7126','M0-16 5-6 9-10 8-3 16-4 13 1 16 3 6 8 7 11 1 10 0 15 -1 10 -8 11 -6 8 -16 3 -13 1 -16-4 -8-3 -9-10 -5-6Z','M0-10 1 3 10 0 1 6 0 11 -1 6 -10 0 -1 3Z','#ffd849');
    const bubble = icon('#287dbc','#6ee8ffb5','M14 0A14 14 0 1 1-14 0A14 14 0 1 1 14 0Z','M-11 0Q-9-12 1-10Q2-5-11 0M5 10Q11 6 10 2Q6 4 5 10Z','#fff');
    const lily = icon('#287840','#76d62a','M2 3 12-4A16 10 0 1 0 16 3Z','M-2 5Q-12 4-13-8L-6-4Q-5-11-2-15Q2-11 2-4L9-9Q8 4-2 5Z','#ffebef');
    const splash = icon('#1366b5','#20d8ff','M0-16C-3-9-12-3-12 3A12 12 0 0 0 12 3C12-4 4-9 0-16Z','M-3-5Q-13 5-4 9Q-5 4-3-5Z');
    const flame = icon('#d32d23','#ff820e','M0-17Q12-9 9-1L13-5C20 15 1 18-6 13Q-17 8-10-8L-7-1Q2-8 0-17Z','M2-5C5 4-7 3-4 0Q-11 13 1 13Q12 12 2-5Z','#fff055');
    const flake = icon('#3185ce','#eeffff','M-2-15H2V-4L12-10 14-6 4 0 14 6 12 10 2 4V15H-2V4L-12 10 -14 6 -4 0 -14-6 -12-10 -2-4Z','M0-6 5-3 5 3 0 6 -5 3 -5-3Z','#8ae8ff');
    const ice = icon('#2869bd','#5ddfff','M0-16 11-5 9 7 0 16 -10 6 -11-5Z','M0-14 0 11 -8-4Z M1-11 9-5 2-3Z','#fff');
    const flower = icon('#c33668','#ffa6c8','M-6-5C-8-19 8-19 6-5C19-11 20 5 9 5C16 17 1 19 0 10C-3 19-16 17-9 5C-21 4-18-11-6-5Z','M5 0A5 5 0 1 0-5 0A5 5 0 1 0 5 0Z','#fff27b');
    const paw = icon('#315dae','#fafaff','M0 10C-15 17-14 6-6 2Q0-3 6 2C15 7 13 17 0 10ZM-7-5a4 4 0 1 1-8 0a4 4 0 1 1 8 0M4-11a4 4 0 1 1-8 0a4 4 0 1 1 8 0M15-5a4 4 0 1 1-8 0a4 4 0 1 1 8 0','M-8 10Q-1 5 8 10Q0 0-8 10Z','#85daff');
    const bolt = icon('#cf4415','#ffdb16','M-1-16H11L3-3H12L-8 17 -3 3H-11Z','M0-14H5L-5 0H-8Z');
    const bamboo = icon('#297835','#a2dd24','M-7 14Q-10-12 11-15Q10 2-3 7Q5 1 16 2Q9 11-4 11ZM-10 7Q-17 1-14-10Q-6-6-10 7Z','M-4 5Q0-6 7-10Z');
    const heart = 'M0 14C-29-5-9-21 0-9C11-22 27-4 0 14Z';
    const light = 'M-11 0Q-13-9-5-9Q-4-6-11 0Z';
    const pink = icon('#c12468','#ff6793',heart,light);
    const lilac = icon('#7134b7','#c294ff',heart,light);
    const bone = icon('#ad5913','#ffe3a7','M-10-4C-17-3-19 5-10 6C-10 15-1 13-1 7L9 0C16 4 19-7 11-7C12-16 2-15 2-10Z','M-10 0 6-10 5-6 -10 3Z');
    const gum = icon('#18725a','#56ddb3','M10-16C11-4 13 12-12 15Q-5 10-6 2Q-8-9 10-16Z','M6-10Q0-4-4 9Z');
    const track = icon('#746021','#ffcc44','M0 15Q-11 15-8 6Q-17 1-14-9L-5-3Q-7-11 0-16Q7-10 5-3L14-9Q17 1 8 6Q11 15 0 15Z','M0-11 2 2 -2 2Z');

    // Same order as the character picker. The rabbit has its own star burst.
    const themes = [
        [moon,star], [maple,star,'flutter'], [lily,bubble,'float'], null,
        [splash,bubble,'float'], [flame,star,'float'], [flake,ice,'flutter'], [ice,flake],
        [flower,pink,'flutter'], [paw,flake], [bolt,star], [bamboo,star,'flutter'],
        [pink,bubble,'float'], [bone,star], [gum,lilac,'flutter'], [track,bolt]
    ];
    // Landmarks around the head, with staggered starts in seconds.
    const arc = [
        [-143,3,.27],[-146,-60,.04],[-125,-106,.18],[-84,-136,.08],
        [-28,-139,.22],[35,-138,.04],[88,-126,.12],[120,-87,.22],
        [127,-31,0],[117,16,.14]
    ];
    return function drawCheers(ctx,index,x,y,t) {
        const theme = themes[index];
        if (!theme || t<=.16 || t>=1.7) return;
        const flutter = theme[2]==='flutter', float = theme[2]==='float';
        for (let i=0;i<arc.length;i++) {
            const [dx,dy,delay] = arc[i];
            const p = (t-.16-delay)/1.24;
            if (p<=0 || p>=1) continue;
            const mark = i%2 ? theme[0] : theme[1];
            const sway = Math.sin(i+7*p);
            const fall = float ? 47*(1-p)**1.6-7 : 64*(1-p)**3+(flutter ? 42 : 18)*p*p;
            const scale = (i%2 ? 1.03 : .69)*Math.min(1,5*p,3.4*(1-p));
            ctx.save();
            ctx.translate(x+dx*(1-.36*(1-p)**3)+(flutter ? 5 : 2)*sway, y+dy+fall+4*sway);
            ctx.rotate(dx*.002+(flutter ? .53 : .14)*sway+(i%2 ? 0 : 2*p));
            ctx.scale(scale,scale);
            ctx.lineJoin = 'round';
            ctx.lineWidth = 4;
            ctx.strokeStyle = mark.edge;
            ctx.stroke(mark.path);
            ctx.fillStyle = mark.fill;
            ctx.fill(mark.path);
            ctx.fillStyle = mark.light;
            ctx.fill(mark.shine);
            ctx.restore();
        }
    };
})();
