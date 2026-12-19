// Student-designed canopies share the painted sprites' 304 x 294 coordinate system.
// Indices are saved with the pilot, so new options go at the end of each list.
window.Canopies = (() => {
    'use strict';
    const shapes = ['Classic', 'Globe', 'Heart', 'Kitten', 'Pumpkin', 'Diamond',
        'Teddy', 'Star', 'Bunny', 'Crown', 'Cloud', 'Rocket'];
    const patterns = ['Panels', 'Spiral', 'Check', 'Spots', 'Stars', 'Zigzag', 'Hoops', 'Scales',
        'Diamonds', 'Bolts', 'Hearts', 'Daisies', 'Clouds', 'Plaid', 'Waves', 'Honeycomb'];
    const trims = ['Tassels', 'Flags', 'Pearls', 'Braid', 'Jewels', 'Plain',
        'Bows', 'Stars', 'Lanterns', 'Flowers', 'Lace', 'Fringe'];
    const colours = [
        ['Cherry','#e81031'], ['Tangerine','#ff7414'], ['Sunflower','#ffcc16'], ['Lime','#96d91a'],
        ['Leaf','#17a94c'], ['Jade','#00968b'], ['Sky','#71dfff'], ['Ocean','#1954d9'],
        ['Turquoise','#00dacf'], ['Midnight','#272473'], ['Violet','#873fe0'], ['Lilac','#c59aff'],
        ['Berry','#ef2184'], ['Rose','#ff8fa6'], ['Cream','#fff1cc'], ['Snow','#ffffff'],
        ['Black','#000000'], ['Charcoal','#373844'], ['Silver','#b7c7d9'], ['Brown','#713a20'],
        ['Caramel','#ce8047'], ['Peach','#ffbe96'], ['Lemon','#fff590'], ['Mint','#94ffcd'],
        ['Forest','#055335'], ['Neon green','#43ff19'], ['Electric blue','#00a4ff'], ['Navy','#071a40'],
        ['Plum','#581755'], ['Candy','#ff94de'], ['Neon pink','#ff00be'], ['Crimson','#97082c']
    ].map(([name,hex]) => ({name,hex}));
    const defaults = {shape:0,pattern:0,primary:7,secondary:8,logo:1,trim:0};

    // Widths at 40-unit intervals guide the curved panels, separately from
    // the silhouette so ears, lobes and other details don't distort the print.
    const forms = [
        {
            outline:'M152 5C70 5 6 48 6 119C6 212 91 206 121 272H183C213 206 298 212 298 119C298 48 234 5 152 5Z',
            widths:[28,109,140,147,141,111,57,26], logoY:89, size:134, trimY:149, span:131
        },
        {
            outline:'M152 4C71 4 7 56 7 138C7 221 61 271 152 271C243 271 297 221 297 138C297 56 233 4 152 4Z',
            widths:[23,105,137,146,146,135,104,33], logoY:95, size:148, trimY:159, span:134
        },
        {
            outline:'M152 43C104 -29 5 8 5 96C5 189 40 226 121 272H183C264 226 299 189 299 96C299 8 200 -29 152 43Z',
            widths:[71,132,148,147,141,124,83,24], logoY:108, size:113, trimY:160, span:126
        },
        {
            outline:'M152 37C61 37 6 78 6 151C6 212 55 244 119 272H185C249 244 298 212 298 151C298 78 243 37 152 37Z',
            widths:[8,60,124,145,149,136,98,20], logoY:105, size:121, trimY:162, span:135
        },
        {
            outline:'M152 6Q125 6 108 23C86 17 56 35 47 59C-7 82 -7 182 33 206Q44 226 64 228Q85 257 119 272H185Q219 257 240 228Q260 226 271 206C311 182 311 82 257 59C248 35 218 17 196 23Q179 6 152 6Z',
            widths:[38,94,135,147,145,129,85,21], logoY:93, size:130, trimY:151, span:133
        },
        {
            outline:'M152 4L233 34L296 109L291 189L184 272H120L13 189L8 109L71 34Z',
            widths:[2,90,124,145,143,127,75,23], logoY:92, size:124, trimY:149, span:131
        },
        {
            outline:'M152 33C72 33 12 94 12 163Q12 229 88 249Q110 255 120 272H184Q194 255 216 249Q292 229 292 163C292 94 232 33 152 33Z',
            widths:[4,45,109,134,141,133,93,25], logoY:105, size:122, trimY:165, span:130
        },
        {
            outline:'M139 13Q152 -5 165 13L204 67L282 77Q310 82 290 108L263 149L287 231Q292 258 265 250L207 233L183 271H121L97 233L39 250Q12 258 17 231L41 149L14 108Q-6 82 22 77L100 67Z',
            widths:[10,40,141,138,118,130,130,21], logoY:108, size:109, trimY:161, span:112
        },
        {
            outline:'M152 73C57 73 15 112 15 171C15 232 80 236 121 271H183C224 236 289 232 289 171C289 112 247 73 152 73Z',
            widths:[2,17,60,122,137,132,79,28], logoY:129, size:101, trimY:177, span:127
        },
        {
            outline:'M14 47L78 85L152 16L226 85L290 47L278 195Q275 221 250 233L184 271H120L54 233Q29 221 26 195Z',
            widths:[10,35,137,134,131,126,89,20], logoY:113, size:111, trimY:170, span:120
        },
        {
            outline:'M152 7Q199 7 213 48C262 38 280 79 272 107C312 124 308 192 274 208Q269 246 223 241Q211 265 181 272H123Q93 265 81 241Q35 246 30 208C-4 192 -8 124 32 107C24 79 42 38 91 48Q105 7 152 7Z',
            widths:[14,61,122,139,148,136,89,25], logoY:103, size:130, trimY:164, span:133
        },
        {
            outline:'M152 4C131 4 34 74 34 158Q34 223 119 272H185Q270 223 270 158C270 74 173 4 152 4Z',
            widths:[10,57,94,112,119,106,74,23], logoY:105, size:117, trimY:169, span:111
        }
    ];
    const tau = Math.PI*2;
    function gradient(g, stops) {
        stops.forEach((colour,i) => g.addColorStop(i/(stops.length-1),colour));
        return g;
    }
    function linear(c,x1,y1,x2,y2,...stops) {
        return gradient(c.createLinearGradient(x1,y1,x2,y2),stops);
    }
    function round(c,x,y,r,...stops) {
        return gradient(c.createRadialGradient(x,y,0,x,y,r),stops);
    }
    function paint(c, path, fill, stroke, width = 1) {
        if (typeof path === 'string') path = new Path2D(path);
        if (fill) {
            c.fillStyle = fill;
            c.fill(path);
        }
        if (stroke) {
            c.strokeStyle = stroke;
            c.lineWidth = width;
            c.stroke(path);
        }
    }
    function oval(c,x,y,rx,ry,fill,stroke,width,turn = 0) {
        const path = new Path2D();
        path.ellipse(x,y,rx,ry,turn,0,tau);
        paint(c,path,fill,stroke,width);
    }
    function gold(c,x,y,w,h) {
        return linear(c,x,y,x+w,y+h,'#bb5909','#ffcf22','#fff8aa','#ffcf1f','#fcaf08','#ffe84b','#ad4803');
    }

    // u measures panel widths around the inflated envelope. Meridians crowd
    // together at the edges and horizontal bands dip slightly towards us.
    function projection({widths}) {
        function radius(y) {
            const t = Math.max(0, Math.min(279.99,y))/40;
            const i = Math.floor(t), p = t-i;
            const a = widths[i-1] ?? 2*widths[0]-widths[1], b = widths[i];
            const d = widths[i+1], e = widths[i+2] ?? 2*d-b;
            return b + .5*p*(d-a+p*(2*a-5*b+4*d-e+p*(3*(b-d)+e-a)));
        }
        return (u,v) => {
            const theta = Math.max(-3.5, Math.min(3.5,u))*Math.PI/7;
            const y = v + 11*Math.cos(theta)*Math.sin(v*Math.PI/280);
            return [152+Math.sin(theta)*radius(y),y];
        };
    }
    function curve(path, project, a, b, count, fn) {
        for (let i=0; i<=count; i++) {
            path.lineTo(...project(...fn(a+(b-a)*i/count)));
        }
    }
    const motifs = [
        'M-4 -18H14L3 -4H14L-10 19L-4 4H-14Z',
        'M0 16C-7 10 -27 -4 -15 -14Q-7 -19 0 -10Q7 -19 15 -14C27 -4 7 10 0 16Z',
        'M-6 -8C-8 -22 8 -22 6 -8C19 -15 23 1 10 3C23 11 9 23 0 11C-9 23 -23 11 -10 3C-23 1 -19 -15 -6 -8ZM-5 0A5 5 0 1 0 5 0A5 5 0 1 0 -5 0Z',
        'M-14 11C-26 11 -26 -7 -14 -6C-12 -21 8 -23 11 -9Q19 -11 19 -4C30 -1 24 11 17 11Z'
    ].map(d => new Path2D(d));
    function fabric(c, project, {pattern}, primary, accent) {
        c.fillStyle = primary;
        c.fillRect(0,0,304,280);
        const print = new Path2D();
        const longitudinal = (u,v) => [u+(pattern===1 ? (v-134)/61 : 0),v];
        function panel(left,top,right,bottom) {
            const path = new Path2D();
            const steps = Math.ceil((bottom-top)/7);
            curve(path,project,top,bottom,steps,v => longitudinal(left,v));
            curve(path,project,left,right,7,u => longitudinal(u,bottom));
            curve(path,project,bottom,top,steps,v => longitudinal(right,v));
            curve(path,project,right,left,7,u => longitudinal(u,top));
            path.closePath();
            print.addPath(path);
        }
        if (pattern<=1) {
            for (let u=-5.5; u<=5.5; u+=2) panel(u,0,u+1,280);
        } else if (pattern===2) {
            for (let row=0; row<7; row++) {
                for (let u=-3.5+(row%2); u<3.5; u+=2) panel(u,row*40,u+1,(row+1)*40);
            }
        } else if (pattern===3 || pattern===4) {
            const star = pattern===4;
            for (let row=0; row<7; row++) {
                for (let u=-3+(row%2)*.5; u<3.5; u++) {
                    const v = row*39+17;
                    const path = new Path2D();
                    const n = star ? 10 : 28;
                    for (let i=0; i<n; i++) {
                        const a = i*tau/n, r = star ? (i%2 ? 7.7 : 17) : 12;
                        path.lineTo(...project(u+r*Math.sin(a)/54,v-r*Math.cos(a)));
                    }
                    path.closePath();
                    print.addPath(path);
                }
            }
        } else if (pattern===5 || pattern===6) {
            for (let row=0; row<6; row++) {
                const path = new Path2D();
                const offset = u => row*56-16 + (pattern===5 ? 54*Math.abs(u-Math.round(u)) : 0);
                curve(path,project,-3.5,3.5,56,u => [u,offset(u)]);
                curve(path,project,3.5,-3.5,56,u => [u,offset(u)+28]);
                path.closePath();
                print.addPath(path);
            }
        } else if (pattern===7) {
            for (let row=0; row<10; row++) {
                for (let u=-3.5+(row%2)*.5; u<=3.5; u++) {
                    const path = new Path2D();
                    curve(path,project,-.5,.5,16,t => [u+t, row*31 + 15*(1-4*t*t)]);
                    print.addPath(path);
                }
            }
        } else if (pattern===8) {
            for (let row=0;row<6;row++) {
                for (let u=-3.5;u<3.5;u++) {
                    const path = new Path2D();
                    const v = row*50;
                    curve(path,project,0,1,10,t => [u+t,v+50*Math.abs(t-.5)]);
                    curve(path,project,1,0,10,t => [u+t,v+50*(1-Math.abs(t-.5))]);
                    path.closePath();
                    print.addPath(path);
                }
            }
        } else if (pattern<=12) {
            // Local tangents squeeze the prints at the sides and tip.
            for (let row=0;row<7;row++) {
                for (let u=-3+(row%2)*.5;u<=3;u++) {
                    const v = row*40+19;
                    const [x,y] = project(u,v);
                    const [a,b] = project(u+.5,v), [d,e] = project(u-.5,v);
                    const [f] = project(u,v+10), [g] = project(u,v-10);
                    const matrix = {a:(a-d)/56,b:(b-e)/56,c:(f-g)/24,d:1,e:x,f:y};
                    print.addPath(motifs[pattern-9],matrix);
                }
            }
        } else if (pattern===13) {
            for (let u=-3;u<=3;u++) panel(u-.23,0,u+.23,280);
            c.save();
            c.globalAlpha = .58;
            paint(c,print,accent);
            const bands = new Path2D();
            const pinstripe = new Path2D();
            for (let v=0;v<=280;v+=48) {
                const stripe = new Path2D();
                curve(stripe,project,-3.5,3.5,30,u => [u,v]);
                curve(stripe,project,3.5,-3.5,30,u => [u,v+21]);
                bands.addPath(stripe);
                const line = new Path2D();
                curve(line,project,-3.5,3.5,30,u => [u,v+34]);
                pinstripe.addPath(line);
            }
            paint(c,bands,accent);
            paint(c,pinstripe, null,'#fff4bb',3.5);
            c.restore();
            return;
        } else if (pattern===14) {
            for (let v=-18;v<280;v+=58) {
                const path = new Path2D();
                const wave = u => v + 12*Math.sin(3.4*u);
                curve(path,project,-3.5,3.5,64,u => [u,wave(u)]);
                curve(path,project,3.5,-3.5,64,u => [u,wave(u)+28]);
                path.closePath();
                print.addPath(path);
            }
        } else {
            for (let row=0;row<=9;row++) {
                for (let u=-3.5+(row%2)*.5;u<=3.5;u++) {
                    const hex = new Path2D();
                    for (let i=0;i<6;i++) {
                        const a = tau*i/6;
                        hex.lineTo(...project(u+Math.sin(a)/Math.sqrt(3),row*33+22*Math.cos(a)));
                    }
                    hex.closePath();
                    print.addPath(hex);
                }
            }
            paint(c,print,null,accent,5.5);
            return;
        }
        paint(c,print,pattern===7 ? null : accent,pattern===7 ? accent : '#fff7cb55',pattern===7 ? 8 : 1);
    }

    // Keep the coloured fabric luminous while picking out the padded seams.
    function light(c,project,outline,shape) {
        for (let u=-2.5; u<3; u++) {
            const seam = new Path2D();
            curve(seam,project,0,278,53,y => [u,y]);
            for (const [width,ink] of [[19,'#40052f0a'],[13,'#430e2912'],[7,'#46061a1b'],[3.4,'#42142824'],[1.4,'#4110206b']]) {
                paint(c,seam,null,ink,width);
            }
            c.save();
            c.translate(1.65,0);
            paint(c,seam,null,'#fffbd780',1.15);
            c.setLineDash([1.5,3.2]);
            c.translate(2.4,0);
            paint(c,seam,null,'#fffddc77',.85);
            c.restore();
        }
        for (let u=-3; u<=3; u++) {
            const [x,y] = project(u-.17,70);
            c.save();
            c.translate(x,y);
            c.rotate(u*.25);
            c.scale(.38,1);
            oval(c,0,0,69,69,round(c,0,0,69,'#fff9db57','#ffefbd26','#fff2c200'));
            oval(c,-5,-18,18,29,round(c,-5,-18,18,'#fffdeb85','#fff8cf00'));
            c.restore();
        }
        if (shape===5) {
            paint(c,'M152 4L71 34L8 109L152 92L296 109L233 34Z','#fff8c233');
            paint(c,'M152 4L71 34L8 109L77 101ZM152 4L227 101L233 34Z','#fff8ef55');
            paint(c,'M8 109L77 101L120 272L13 189ZM296 109L227 101L184 272L291 189Z','#3e083338');
            paint(c,'M8 109L152 92L296 109M71 34L77 101L120 272M233 34L227 101L184 272',null,'#fff7c0ad',1.5);
        }
        paint(c,outline,round(c,124,97,178,'#d1520000','#bf400000','#82173900','#56102b33','#3d0d418c'));
        paint(c,outline,linear(c,0,164,0,272,'#36002200','#55103535','#ff822237'));
        paint(c,outline,round(c,70,42,96,'#fffad49e','#fff8bf33','#fff8cb00'));
        paint(c,outline,null,linear(c,0,0,0,277,'#fff9cfaa','#ffdb8c55','#ffb15244'),8);
        paint(c,outline,null,linear(c,22,27,180,265,'#fffee8','#ffdb9e94','#ffcb5a63'),3);
    }
    // Silhouette details behind the main envelope, mirrored at the centre.
    function attachments(c,shape,primary,accent) {
        if (![3,6,8,11].includes(shape)) return;
        for (let side of [-1,1]) {
            c.save();
            c.translate(152,0);
            c.scale(side,1);
            if (shape===3) {
                paint(c,'M39 58Q87 14 128 5Q145 2 137 116Z',primary,'#743423',2.4);
                paint(c,'M39 58Q87 14 128 5Q145 2 137 116Z',
                    linear(c,90,15,128,85,'#fffacfaa','#ffef9500','#36174566'),'#ffedbd',1.5);
                paint(c,'M65 63Q97 32 124 23Q131 40 124 106Z',accent,'#92341999',3);
                paint(c,'M65 63Q97 32 124 23Q131 40 124 106Z',
                    linear(c,99,28,121,72,'#72263a80','#fff9bc20','#3a143a62'),'#fff9bcaa',1.3);
            } else if (shape===6) {
                oval(c,96,55,50,50,primary,'#7d451e',3);
                oval(c,96,55,49,49,round(c,81,25,79,'#fff6d094','#ffc67e24','#35063899'),'#fff2bc',2);
                oval(c,96,55,33,33,accent,'#ffe8aa',3);
                oval(c,96,55,33,33,round(c,101,71,52,'#ffebbe77','#ff87350b','#47022694'),'#48143788',2);
                paint(c,'M57 42Q65 21 86 17',null,'#fffde68c',4);
            } else if (shape===8) {
                const ear = 'M19 97C9 56 36 -11 65 8C87 22 85 71 74 110Z';
                const inside = 'M34 98C29 69 45 21 58 24C75 28 67 88 62 104Z';
                paint(c,ear,primary,'#7d451e',4);
                paint(c,ear,linear(c,22,49,79,60,'#5a043a88','#fffbd277','#fcab5a22','#3b062f91'),'#ffe99b',2);
                paint(c,inside,accent,'#ffebcf',4);
                paint(c,inside,linear(c,51,24,48,88,'#65093288','#ff8f9877','#47022690'),'#6a1a5366',1.8);
                paint(c,'M32 39Q41 16 53 14',null,'#fffcedb0',3.8);
            } else {
                const fin = 'M89 105C137 130 148 172 146 235Q145 252 131 238L85 200Z';
                paint(c,fin,accent,'#752513',4);
                paint(c,fin,linear(c,95,189,145,177,'#3e092faa','#f8784324','#fffda070','#40032144'),'#ffe182',2.5);
                paint(c,'M107 158Q134 176 141 220L104 196Z',primary,'#ffdd72',3);
                paint(c,'M121 144Q139 168 140 186',null,'#fffbd180',4);
            }
            c.restore();
        }
    }
    function detail(c,shape,accent) {
        if (shape===7) {
            paint(c,'M152 6L152 129L100 67ZM10 82L152 129L41 149ZM294 82L152 129L204 67ZM152 129L265 247L263 149ZM152 129L39 247L97 233Z','#fff4b452');
            paint(c,'M152 6V129M11 83L152 129L293 83M37 246L152 129L267 246',null,'#fff4c18a',3);
        } else if (shape===9) {
            const rim = 'M14 47L78 85L152 16L226 85L290 47';
            paint(c,rim,null,'#773205',15);
            paint(c,rim,null,gold(c,14,0,276,0),12);
            paint(c,rim,null,'#fff599',3);
            for (const [x,y] of [[14,47],[152,16],[290,47]]) bead(c,x,y,12);
            for (const x of [53,251]) jewel(c,x,123,accent);
        } else if (shape===10) {
            paint(c,'M55 90C74 52 115 85 95 118M258 79Q236 58 217 86M38 146Q67 146 62 110M222 139Q245 160 273 135',
                null,'#fffbd270',7);
        } else if (shape===11) {
            const tip = 'M152 4C141 4 115 21 89 46Q152 32 215 46C189 21 163 4 152 4Z';
            paint(c,tip,accent,'#5d2c1d',3);
            paint(c,tip,linear(c,93,20,214,20,'#43013b55','#fff8cb96','#ff9b4e20','#4c0d47a6'),'#ffec96',1.7);
            paint(c,'M90 46Q152 32 214 46',null,gold(c,85,45,122,0),6);
            for (let i=0;i<5;i++) bead(c,102+i*25,40+(i-2)**2,3.5);
        }
    }

    function bead(c,x,y,r,pearl=false) {
        const ink = pearl ? ['#ffffff','#fffdea','#ffe8c6','#af6c73'] :
            ['#ffffdf','#ffe749','#ffb309','#b04e00'];
        oval(c,x,y,r,r,round(c,x-r*.31,y-r*.36,r*1.35,...ink),'#8b420b',.9);
        oval(c,x-r*.3,y-r*.36,r*.23,r*.2,'#fffef1');
    }
    function tassel(c,x,y) {
        c.save();
        c.translate(x,y);
        bead(c,0,10,4.3);
        paint(c,'M-4 14Q-12 18 -14 40Q0 48 14 40Q12 18 4 14Z',gold(c,-14,0,28,0),'#9d4304',1.4);
        paint(c,'M-3 18L-8 39M0 18V42M4 18L9 39',null,'#fff8ab9c',1.4);
        paint(c,'M-13 39Q0 45 13 39',null,'#fff581',1.6);
        oval(c,0,15,6.5,2.1,gold(c,-6,0,12,0),'#aa5107',1);
        for (let i=0; i<4; i++) bead(c,6*Math.cos(i*tau/4),6*Math.sin(i*tau/4),4.8);
        bead(c,0,0,4.1);
        c.restore();
    }
    function jewel(c,x,y,ink) {
        c.save();
        c.translate(x,y);
        paint(c,'M0 -14L12 0L0 17L-12 0Z',gold(c,-11,-9,23,21),'#8f440d',1.4);
        paint(c,'M0 -9L7 0L0 11L-7 0Z',ink,'#b2540a');
        paint(c,'M0 -9L-7 0H0Z','#ffffffd4');
        paint(c,'M0 -9L7 0H0Z','#ffffff6b');
        paint(c,'M0 11L7 0H0Z','#52022769');
        c.restore();
    }
    function bow(c,x,y,ink) {
        c.save();
        c.translate(x,y);
        if (x<21 || x>283) c.scale(.86,.92);
        for (let i=0;i<2;i++) {
            c.scale(-1,1);
            const tail = 'M0 0Q1 20 11 29L10 19L15 19L5 0Z';
            paint(c,tail,ink,'#652405',3);
            paint(c,tail,linear(c,1,2,7,27,'#441433ad','#fffba367','#c600470b'),'#ffed77',1.5);
            const loop = 'M0 0Q19 -24 15 0Q19 19 0 4Z';
            paint(c,loop,ink,'#793013',3);
            paint(c,loop,linear(c,7,-9,6,12,'#fffcb4cf','#f9313e0b','#570130a1'),'#fff196',1.6);
            paint(c,'M1 2L12 -2',null,'#60073988',2);
        }
        bead(c,0,2,6);
        c.restore();
    }
    function charms(c,trim,at,middle,accent) {
        const count = (middle ? 5 : 3)*(trim===11 ? 2 : 1);
        for (let j=0;j<count;j++) {
            const t = (j+.5)/count;
            const [x,y] = at(t);
            const [a,b] = at(j/count), [d,e] = at((j+1)/count);
            if (trim===7) {
                const star = new Path2D();
                for (let i=0;i<10;i++) {
                    const angle = i*tau/10, r = i%2 ? 5.4 : 11.5;
                    star.lineTo(x+r*Math.sin(angle),y+1-r*Math.cos(angle));
                }
                star.closePath();
                paint(c,star,linear(c,x,y-9,x,y+9,'#fffec2','#ffe538','#ff8f07'),'#ac4a01',1.6);
                paint(c,`M${x} ${y-9}l1 10 -9 -3 6 -1Z`,'#ffffeb');
            } else if (trim===8 && j%2===1) {
                const h = 12 + (middle ? 7 : 0);
                paint(c,`M${x} ${y}v${h+26}`,null,'#fdb400',4);
                oval(c,x,y+h,13,14,linear(c,x-13,0,x+13,0,'#c8180d','#ff5f0a','#ffed6e','#ff5f0a','#c8180d'),'#883b08',1.8);
                for (const k of [-13,13]) oval(c,x,y+h+k,8,3,gold(c,x-7,0,15,0),'#933401',1);
                oval(c,x-2,y+h,5,9,'#fffca87d');
            } else if (trim===9) {
                for (let i=0;i<5;i++) {
                    const angle = i*tau/5;
                    oval(c,x+Math.sin(angle)*7,y-Math.cos(angle)*7,5,6,j%2 ? accent : '#fffbe7','#bb520f',1.3,angle);
                }
                bead(c,x,y,5);
            } else if (trim===10) {
                const loop = `M${a} ${b} Q${x} ${y+32} ${d} ${e}`;
                paint(c,loop,null,'#873605',10);
                paint(c,loop,null,'#fff6c9',7);
                paint(c,loop,null,'#fff',2.7);
                bead(c,x,y+17,4.5);
            } else if (trim===11) {
                const fringe = `M${a} ${b}L${d} ${e}L${x} ${y+(j%2 ? 39 : 28)}Z`;
                paint(c,fringe,accent,'#922d15',2.8);
                paint(c,fringe,linear(c,a,b,d,e,'#ff760d55','#ffefab67','#53113b99'),'#ffdf5b',1.8);
                bead(c,x,y+4,3);
            }
        }
    }
    function trim(c,{trim},form,primary,accent) {
        if (trim===5) return;
        const {span,trimY:y} = form;
        const knots = [[152-span,y+12],[94,y],[210,y],[152+span,y+12]];
        for (let i=0; i<3; i++) {
            const [x1,y1] = knots[i], [x2,y2] = knots[i+1];
            const sag = i===1 ? 30 : 24;
            const at = t => [x1+(x2-x1)*t, y1+(y2-y1)*t+4*sag*t*(1-t)];
            const arc = new Path2D();
            arc.moveTo(x1,y1);
            arc.quadraticCurveTo((x1+x2)/2,(y1+y2)/2+2*sag,x2,y2);
            if (trim===0) {
                c.save();
                c.translate(0,5);
                paint(c,arc,null,'#450c2770',25);
                c.translate(0,-2);
                paint(c,arc,null,'#a74a06',23);
                paint(c,arc,null,linear(c,x1,0,x2,0,'#d86600','#ffb306','#fff994','#ffce00','#c96103'),20);
                c.translate(0,-5);
                paint(c,arc,null,'#fff59f',4);
                c.translate(0,10);
                paint(c,arc,null,'#ef8d00a3',4);
                c.restore();
            } else if (trim===1 || trim===2) {
                paint(c,arc,null,'#893608',5);
                paint(c,arc,null,'#ffe567',2.8);
                const count = trim===1 ? (i===1 ? 5 : 3) : (i===1 ? 10 : 7);
                for (let j=0; j<count; j++) {
                    const t = (j+.5)/count;
                    const [x,b] = at(t);
                    if (trim===2) {
                        bead(c,x,b,6,true);
                    } else {
                        const [a1,b1] = at(t-.445/count), [a2,b2] = at(t+.445/count);
                        const flag = 'M'+a1+' '+b1+'L'+a2+' '+b2+'L'+(x+2)+' '+(b+24)+'Z';
                        paint(c,flag,j%2 ? primary : accent,'#893b09',3.4);
                        paint(c,flag,linear(c,x,b,x+4,b+23,'#fffbd477','#fffbd400','#400d3459'),'#ffe472',1.9);
                    }
                }
            } else if (trim===3) {
                paint(c,arc,null,'#79350d',21);
                paint(c,arc,null,'#ffdf31',18);
                paint(c,arc,null,accent,12);
                const braid = new Path2D();
                for (let j=0; j<=40; j++) {
                    const [x,b] = at(j/40);
                    braid.lineTo(x,b+5*Math.cos(j*tau/5));
                }
                paint(c,braid,null,'#9f4c09',4);
                paint(c,braid,null,'#fff17b',2.7);
            } else if (trim===4) {
                paint(c,arc,null,'#863d08',10);
                paint(c,arc,null,'#ffe045',7);
                paint(c,arc,null,'#fffec0',2.2);
                jewel(c,...at(.5),accent);
            } else {
                const ribbon = trim===6 || trim===11;
                paint(c,arc,null,'#742b0c',ribbon ? 15 : 6);
                paint(c,arc,null,ribbon ? '#ffe576' : '#ffdb44',ribbon ? 12 : 3.5);
                paint(c,arc,null,ribbon ? primary : '#fff4b6',ribbon ? 8 : 1.4);
                if (trim!==6) charms(c,trim,at,i===1,accent);
            }
        }
        for (const [x,b] of knots) {
            if (trim===0) tassel(c,x,b);
            else if (trim===4) jewel(c,x,b,primary);
            else if (trim===6) bow(c,x,b,accent);
            else if (trim===9 || trim===10) bead(c,x,b,7,true);
            else bead(c,x,b,8.5);
        }
    }

    function collar(c) {
        paint(c,'M113 267Q152 256 191 267L182 285H122Z',gold(c,113,0,78,0),'#853508',2);
        paint(c,'M119 274Q152 266 185 274',null,'#ad460268',3.3);
        paint(c,'M114 267Q152 256 190 267',null,'#81360b',7);
        paint(c,'M114 267Q152 256 190 267',null,gold(c,114,0,76,0),5);
        paint(c,'M116 266Q152 256 188 266',null,'#fff2a3',1.4);
        oval(c,152,285,32,6.6,gold(c,121,0,62,0),'#843407',1.4);
        oval(c,152,286,28,4,linear(c,0,282,0,291,'#622109','#ad4711','#ed9812'));
    }
    function render(design,width=480) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = Math.round(width*294/304);
        canvas.className = 'style';
        canvas.setAttribute('aria-hidden','true');
        const c = canvas.getContext('2d');
        c.scale(canvas.width/304,canvas.height/294);
        c.lineJoin = c.lineCap = 'round';
        const primary = colours[design.primary].hex, accent = colours[design.secondary].hex;
        const form = forms[design.shape], project = projection(form);
        const outline = new Path2D(form.outline);
        attachments(c,design.shape,primary,accent);
        c.save();
        c.clip(outline);
        fabric(c,project,design,primary,accent);
        light(c,project,outline,design.shape);
        c.restore();
        paint(c,outline,null,'#54183196',1.5);
        detail(c,design.shape,accent);
        collar(c);
        trim(c,design,form,primary,accent);
        if (design.logo) window.Emblems.draw(c,design.logo,152,form.logoY,form.size);
        return canvas;
    }
    return {shapes,patterns,colours,trims,defaults,render};
})();
