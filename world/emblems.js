// Balloon appliqués, in a common 100-unit square. Indices are saved with the class.
window.Emblems = (() => {
    'use strict';
    const paths = new Map();
    function path(d) {
        if (typeof d !== 'string') return d;
        if (!paths.has(d)) paths.set(d,new Path2D(d));
        return paths.get(d);
    }
    function oval(x,y,rx,ry=rx,angle=0) {
        const p = new Path2D();
        p.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
        return p;
    }

    const brass = '#ae4a0c', ink = '#243265', gold = ['#fff9a7','#ffdc36','#ffa00a','#f57206'];
    const ruby = ['#ffbac7','#ff477a','#ed175e','#ae004c'];
    const pearl = ['#fffef1','#fff','#c7e9ff','#859edc'];
    const blue = ['#beffff','#39ddff','#0d8dfa','#4035ac'];
    const mint = ['#f4ff88','#a1ec26','#26b343','#047354'];
    const violet = ['#ecd9ff','#c683ff','#7747de','#462394'];
    const peach = ['#fff287','#ffae3a','#ff6b1c','#c63612'];
    const berry = '#942548', pine = '#194e42', plum = '#58217e', cocoa = '#602929';

    function brushes(ctx) {
        function ramp(g,colours) {
            colours.forEach((c,i)=>g.addColorStop(i/(colours.length-1),c));
            return g;
        }
        function wash(colours,top=-38,bottom=40) {
            return ramp(ctx.createLinearGradient(-5,top,6,bottom),colours);
        }
        function gloss(colours,x,y,r) {
            return ramp(ctx.createRadialGradient(x-r*.38,y-r*.44,0,x-r*.28,y-r*.32,r*1.45),colours);
        }
        function fill(d,coat) {
            ctx.fillStyle = coat;
            ctx.fill(path(d));
        }
        function line(d,colour,width) {
            ctx.strokeStyle = colour;
            ctx.lineWidth = width;
            ctx.stroke(path(d));
        }
        // The light raised edge and cast shadow keep the emblem legible on patterned fabric.
        function badge(d,coat,border=brass) {
            ctx.save();
            ctx.translate(0,2.5);
            line(d,'#30103996',10);
            ctx.restore();
            line(d,'#fff4bd',8);
            line(d,border,5);
            fill(d,coat);
            ctx.save();
            ctx.clip(path(d));
            line(d,wash(['#ffffffdd','#fff9c138','#77324060']),3);
            ctx.restore();
        }
        function bead(x,y,r,colours=gold,edge=brass) {
            const p = oval(x,y,r);
            line(p,edge,r*.26);
            fill(p,gloss(colours,x,y,r));
            fill(oval(x-r*.32,y-r*.42,r*.29,r*.14,-.6),'#fffdec');
        }
        function gleam(x,y,r) {
            ctx.save();
            ctx.translate(x,y);
            ctx.scale(r/10,r/10);
            fill('M0-11Q1-1 9 0Q1 1 0 11Q-1 1-9 0Q-1-1 0-11','#fffef1');
            ctx.restore();
        }
        function repeat(n,stamp) {
            ctx.save();
            for (let i=0;i<n;i++) {
                stamp(i);
                ctx.rotate(Math.PI*2/n);
            }
            ctx.restore();
        }
        function eye(x,y,r) {
            fill(oval(x,y,r,r*1.23),'#251332');
            fill(oval(x-r*.25,y-r*.43,r*.37),'#fff');
        }
        return {ctx,fill,line,wash,gloss,badge,bead,gleam,repeat,eye};
    }

    const icons = {
        None: null,
        Star({badge,fill,wash,gleam,repeat}) {
            badge('M0-43 12-15 42-12 20 9 26 39 0 24-26 39-20 9-42-12-12-15Z',wash(gold));
            repeat(5,i=>{
                fill('M0 1 0-41-12-14Z',['#fff994','#ffdc2d','#ffbd12','#fff080','#fffde9'][i]);
                fill('M0 1 0-41 12-14Z',['#ffbf05','#ff9902','#f58604','#ffac02','#ffda09'][i]);
                fill('M0 1 0-40 1-6Z','#fff7ad');
            });
            gleam(-10,-12,9);
        },
        Heart({badge,fill,wash,gleam}) {
            badge('M0 38C-13 28-42 10-42-13C-42-35-16-45 0-24C16-45 42-35 42-13C42 10 13 28 0 38Z',wash(ruby),'#a51f46');
            fill('M-38-8C-36-31-21-38-8-27Q-26-28-38-8 M8-26Q23-41 34-21Q23-30 8-26','#ffeedc');
            fill('M-34-6-13-14 0-6 13-14 34-6 0 32Z','#ff91b356');
            fill('M-34-6 0-6-13-14Z M13-14 0-6 34-6Z','#fff9d790');
            fill('M-13-6 0 32 0-6Z M13-6 0 32 26 3Z','#ffbbd057');
            gleam(-24,-15,10);
        },
        Saturn({ctx,badge,fill,line,gloss,wash,gleam}) {
            ctx.rotate(-.45);
            const ring = 'M-24-11C-52-10-53 14 0 14S52-10 24-11Q59 5 0 5T-24-11Z';
            badge(ring,wash(gold,-11,16));
            const planet = oval(0,0,30);
            badge(planet,gloss(['#fffcc3','#ffb24d','#ef6154','#993379'],0,0,30),'#973447');
            ctx.save();
            ctx.clip(planet);
            fill('M-34-21Q0-11 34-21V-14Q0 0-34-14Z M-35 9Q0 20 35 9V14Q0 29-35 14Z','#fff49597');
            line('M-32-5Q0 7 32-6 M-19 23Q0 29 19 23','#b2315566',3);
            ctx.restore();
            line('M-37-6C-59 19 59 19 37-6','#934129',11);
            line('M-37-6C-59 19 59 19 37-6',wash(gold,-2,15),8);
            line('M-37-6C-59 17 59 17 37-6','#fffdd5',1.6);
            gleam(-12,-16,8);
        },
        Moon({badge,fill,gloss,wash,gleam}) {
            badge('M12-41A41 41 0 1 0 39 7C14 36-25-10 12-41Z',gloss(gold,-8,-3,37));
            fill('M-30 18Q-50-19 1-37Q-36-22-30 18','#fffde0');
            badge('M23-33 27-22 39-20 30-12 32 0 22-6 11 0 14-12 5-20 18-22Z',wash(gold,-33,0));
            gleam(-23,-9,9);
        },
        Paw({badge,fill,gloss,wash}) {
            badge('M0 32C-25 45-46 27-21 9C-10-9 10-9 21 9C46 27 25 45 0 32Z',wash(ruby,-5,36),'#93134e');
            fill('M-22 18Q-5-7 11 5Q-2 3-22 18','#ffe3dc');
            for (const s of [-1,1]) {
                for (const [x,y,r,h,a] of [[13,-24,9.5,14,.18],[34,-6,8,12,.45]]) {
                    badge(oval(s*x,y,r,h,s*a),gloss(ruby,s*x,y,h),'#93134e');
                    fill(oval(s*x-2,y-5,2,4,s*a),'#fff3d9');
                }
            }
        },
        Rainbow({ctx,badge,line,fill,wash,gloss}) {
            badge('M-40 14A40 40 0 0 1 40 14L13 14A13 13 0 0 0-13 14Z',wash(pearl),'#714072');
            const bands = ['#ff3749','#ff9321','#fff338','#54df42','#0bc4ff','#8c53ff'];
            bands.forEach((c,i)=>{
                const r = 37-i*4.4;
                line('M-'+r+' 14A'+r+' '+r+' 0 0 1 '+r+' 14',c,5);
            });
            line('M-34-1Q-25-22-4-23','#fffad39f',2);
            for (const s of [-1,1]) {
                ctx.save();
                ctx.translate(24*s,17);
                badge('M-10-6C-9-20 11-20 12-6C20-6 21 11 8 10Q1 16-6 10C-20 14-23-6-10-6Z',wash(pearl,-12,14),'#4367a7');
                fill(oval(-9,2,8),gloss(pearl,-9,2,8));
                fill(oval(1,-4,11),gloss(pearl,1,-4,11));
                fill(oval(9,2,7),gloss(pearl,9,2,7));
                ctx.restore();
            }
        },
        Crown({badge,fill,wash,line,bead,gleam}) {
            badge('M-37-20-16-4 0-33 16-4 37-20 28 32Q0 26-28 32Z',wash(gold));
            fill('M-34-14-17 1 0-26 0 18-25 18Z','#ffed4b');
            line('M-27 22Q0 17 27 22',brass,5);
            line('M-27 24Q0 19 27 24','#fff992',3);
            for (const s of [-1,1]) {
                bead(s*36,-20,6);
                bead(s*22,8,4,blue);
            }
            bead(0,-34,7);
            const gem = 'M0-12 10 1 0 14-10 1Z';
            line(gem,brass,5);
            fill(gem,wash(ruby,-12,12));
            fill('M0-11V1H-9Z M0 13V1H9Z','#ffe0dd');
            gleam(-3,-4,5);
        },
        Lightning({badge,fill,wash,gleam}) {
            badge('M-2-42H28L6-9 33-12-20 41-8 6-32 10Z',wash(gold));
            fill('M-2-41H10L-13-2-31 9Z','#fffbaa');
            fill('M-13-2 6-9 31-11 2 0-19 39Z','#ffe11e');
            fill('M-13-2 31-11 2 0Z','#fffcaa');
            fill('M2 0 31-11-19 39Z','#ea7603');
            gleam(-12,-14,11);
        },
        Flower({badge,fill,wash,repeat,bead}) {
            repeat(6,()=>{
                badge('M0 6C-30-19-14-51 0-38C14-51 30-19 0 6Z',wash(['#ffebea','#ffa2cd','#f63f7d','#b30e55'],-40,3),'#ae2753');
                fill('M0-30Q-4-18 0 0Q4-18 0-30 M-9-36Q-18-26-7-19Q-12-26-9-36','#fff3d9ba');
            });
            bead(0,0,14);
        },
        Football({ctx,badge,line,fill,gloss,repeat}) {
            const ball = oval(0,0,39);
            badge(ball,gloss(pearl,0,0,39),ink);
            ctx.clip(ball);
            ctx.rotate(.12);
            repeat(5,()=>{
                line('M0-11V-28',ink,2);
                fill('M0-24-13-32-10-43H10L13-32Z',gloss(['#424e82','#0d1737'],0,-31,14));
                line('M13-32 26.42-22.26',ink,1.8);
            });
            fill('M0-15 15-5 9 12-9 12-15-5Z',gloss(['#42517e','#080f2b'],0,0,16));
            fill('M-34 4Q-33-31 5-36Q-29-21-34 4','#ffffff8c');
        },
        Diamond({badge,fill,wash,line,gleam}) {
            badge('M-23-30H23L41-9 0 37-41-9Z',wash(blue),ink);
            fill('M-23-30-16-9 0-30 16-9 23-30Z','#137ece');
            fill('M-23-30-16-9-41-9Z M0-30 16-9-16-9Z','#bcfcff');
            fill('M23-30 41-9H16Z M-41-9H-16L0 37Z','#0451c2');
            fill('M-16-9H0V37Z','#1398e9');
            fill('M0 37 16-9H41Z','#26389e');
            line('M-41-9H41 M-23-30-16-9 0 37 16-9 23-30 M-16-9 0-30 16-9','#c5ffffba',1.5);
            gleam(-16,-9,12);
        },
        Music({badge,fill,wash,line,gleam}) {
            badge('M-20-23 33-38V14C33 29 5 36 5 20Q5 6 24 6V-17L-11-8V26C-11 42-39 47-39 32Q-39 18-20 18Z',wash(['#caa9ff','#9851fd','#5331cb','#21169c']),'#431078');
            line('M-15-19 28-32 M-16-1V20 M28-12V9','#ffc9fa',3);
            fill('M-35 32Q-32 21-19 23Z M9 21Q12 10 25 12Z','#d3caff');
            gleam(16,-23,7);
        },
        Flame({badge,fill,wash,gleam}) {
            badge('M-5-42Q18-29 20-9L29-19C57 53-50 64-33-7L-25 3Q-26-11-14-20C-8-25-3-33-5-42Z',wash(['#ffed37','#ff6e0e','#ff2921','#b71845']),'#a33129');
            fill('M-23 10-15 15C-16-4 7-3 4-23Q17-10 12 6L22-1C32 40-24 53-23 10Z',wash(['#ffee33','#ff9711','#ffd722'],-19,34));
            fill('M-10 20-6 22Q-6 11 5 4C4 18 19 21 8 32Q-7 41-10 20','#fffad2');
            gleam(3,22,7);
        },
        Butterfly({ctx,fill,badge,line,wash,bead}) {
            for (const side of [1,-1]) {
                ctx.save();
                ctx.scale(side,1);
                line('M0-10Q2-24 11-30','#fff6cc',6);
                line('M0-10Q2-24 11-30',ink,3);
                bead(11,-30,3.5);
                badge('M0-6C25-46 54-43 35-4L23 5C46 16 21 57 0 18Z',wash(['#a8fcff','#2988fe','#7e2cc6','#ff3e96']),ink);
                fill('M6 2Q23-30 34-27Q34-6 6 2',wash(['#ffecfb','#ff75da'],-26,2));
                fill('M8 12Q31 6 21 26Q17 33 8 12','#ffa1d9');
                fill('M8 9Q18 1 26 1L23 5Z M14-2Q19-21 29-20Z','#fff8bc');
                bead(19,18,5,blue,ink);
                ctx.restore();
            }
            badge(oval(0,5,5,20),wash(gold,-15,24),ink);
            bead(0,-12,7);
        },
        Rocket({ctx,fill,badge,line,wash,bead}) {
            ctx.translate(4,-4);
            ctx.rotate(.71);
            badge('M-10 19Q-13 32 0 42Q13 32 10 19Z',wash(['#ff391e','#ffca0d'],19,40),'#be3c1d');
            fill('M-6 22Q-5 31 0 34Q5 31 6 22Z','#fffbe1');
            badge('M-12-3Q-32 2-32 31L-13 20H13L32 31Q32 2 12-3Z',wash(ruby,-3,30),'#982747');
            badge('M0-44Q-29-20-14 21H14Q29-20 0-44Z',wash(pearl,-7,24),ink);
            fill('M0-43Q-11-33-15-21Q0-15 15-21Q11-33 0-43',wash(ruby,-43,-19));
            fill('M-10-23Q-7-34 0-39L-6-23Z','#ffd1cb');
            line('M-14 16H14','#ef3452',6);
            bead(0,-4,11,blue,ink);
        },
        Sun({badge,fill,gloss,repeat,gleam}) {
            repeat(10,()=>{
                badge('M0-43-8-24 0-19 8-24Z',gloss(gold,0,-31,13));
                fill('M0-41-7-24 0-21Z','#fff99a');
            });
            badge(oval(0,0,23),gloss(['#ffffb4','#ffea30','#ffac08','#f16d04'],0,0,24));
            fill('M-19 0Q-16-19 2-19Q-10-15-19 0','#fffec8');
            gleam(-11,-11,7);
        },
        Clover({ctx,badge,line,fill,wash}) {
            ctx.rotate(-.38);
            line('M0 0Q8 24-9 39','#fff8be',13);
            line('M0 0Q8 24-9 39','#155a37',9);
            line('M0 0Q8 24-9 39','#7ad52a',4);
            for (const angle of [0,1.95,-1.95]) {
                ctx.save();
                ctx.rotate(angle);
                badge('M0 2C-42-24-15-53 0-35C15-53 42-24 0 2Z',wash(mint,-40,2),'#1a6636');
                fill('M0-33Q-19-47-13-23Q-13-36 0-33 M0-28-3-14-12-21 0-4 12-21 3-14Z','#ffffa7ad');
                ctx.restore();
            }
        },
        Snowflake({repeat,badge,fill,bead}) {
            repeat(6,()=>{
                badge('M-4 0V-22L-14-31-10-36-4-31V-42H4V-31L10-36 14-31 4-22V0Z','#ddffff','#0961b3');
                fill('M0 0V-41H4V-31L10-35 13-31 4-21V0Z','#70deff');
            });
            badge('M0-15 13-8 13 8 0 15-13 8-13-8Z','#d8feff','#3484cc');
            bead(0,0,9,blue,'#2583d3');
        },
        Bee({ctx,badge,line,fill,gloss,bead}) {
            const brown = '#481e25';
            ctx.rotate(-.26);
            for (const s of [1,-1]) {
                badge(oval(s*23,-12,13,21,s*.65),gloss(pearl,s*23,-12,19),'#336d9f');
                line('M0-18Q'+s*5+'-31 '+s*13+'-37',brown,3);
                bead(s*13,-37,4);
            }
            badge('M0 41-7 30H7Z',brown,brown);
            const body = oval(0,6,26,28);
            badge(body,gloss(gold,0,6,28),brown);
            ctx.clip(body);
            line('M-28 5Q0 21 28 5 M-23 19Q0 33 23 19',brown,7);
            for (const s of [-1,1]) {
                fill(oval(s*11,-6,3.5,5),brown);
                fill(oval(s*11-1,-8,1.4),'#fff');
                fill(oval(s*17,0,4,2.4),'#ff7942');
            }
            line('M-4-2Q0 3 4-2',brown,2.5);
        },
        Controller({badge,line,fill,wash,bead}) {
            const pad = 'M-5-22C-34-35-38-14-42 13C-46 38-29 34-14 15H14C29 34 46 38 42 13C38-14 34-35 5-22Z';
            badge(pad,wash(violet,-25,30),ink);
            fill('M-40 6Q-33-34-7-18H7Q33-34 40 6Q31 0 20 9H-20Q-30 0-40 6',wash(pearl,-12,12));
            fill('M-26-16H-18V-9H-11V-1H-18V6H-26V-1H-33V-9H-26Z',ink);
            line('M-23-13V-6H-30','#9dbde6',2);
            for (const [x,y,ramp] of [[22,-14,ruby],[31,-5,gold],[22,4,mint],[13,-5,blue]]) bead(x,y,4.3,ramp,ink);
            line('M-4 1H3',ink,4);
            line('M-38 15Q-39 28-32 24 M38 15Q39 28 32 24','#f1cfff',2);
        },
        Dinosaur({badge,line,fill,wash,gloss,eye}) {
            badge('M-29 25-39 19-30 10-42 1-27-5-35-19-19-18-20-34-3-30 5-40 16-29Z',wash(peach),cocoa);
            badge('M-30 33C-31 12-23 8-26-9C-30-33-5-41 12-28Q18-22 19-18C49-19 49 11 32 16Q22 36 1 24L4 35Q-12 41-30 33Z',gloss(mint,2,-3,37),pine);
            fill('M-13 6Q-2 17 19 10L33 6Q34 21 12 24L-1 20 2 34-12 36Z','#fff5a1');
            fill('M-12 5Q13 14 38 3Q24 35-12 5',cocoa);
            fill('M1 9 7 16 11 10 16 16 21 9 26 14 31 6Z','#fffdf6');
            eye(-4,-13,6);
            fill(oval(30,-7,2.8),pine);
            fill(oval(-13,-3,5,3),'#ff8a68');
            line('M-22-14Q-20-26-8-27','#fbffbd',3);
        },
        'Ice cream'({badge,line,fill,wash,gloss,bead}) {
            badge('M-23-4H23L5 37Q0 46-5 37Z',wash(peach,-5,37),cocoa);
            line('M-11 15 5 30 M-19 0 10 20 M-3 0 15 12 M12 15-5 30 M19 0-10 20 M3 0-15 12','#b44a18',2.2);
            badge('M-29-9C-32-45 29-48 30-8C42 4 28 14 18 6C11 16 7 9 3 9V17Q-3 27-9 17V9Q-16 13-22 6C-36 13-42-4-29-9Z',gloss(['#fff3e1','#ffb4cc','#ff79ae','#ee3180'],0,-12,30),berry);
            line('M-24-14Q-21-24-13-24','#fffaee',4);
            line('M-17-7-12-11 M14-24 18-20','#845be9',4);
            line('M13-9 8-5 M-4-19 1-15','#fff588',4);
            line('M-1-34Q0-42 10-43',pine,3);
            bead(-1,-33,8,ruby,berry);
        },
        Book({badge,fill,line,wash}) {
            badge('M-41-24Q-17-30 0-19Q17-30 41-24V31Q17 25 4 34H-4Q-17 25-41 31Z',wash(ruby),berry);
            for (const s of [-1,1]) {
                const edge = 'M0-21Q'+(s*15)+'-33 '+(s*35)+'-31V20Q'+(s*15)+' 18 0 29Z';
                line(edge,cocoa,3);
                fill(edge,wash(pearl,-27,25));
                for (const y of [-18,-7,4]) line('M'+(s*8)+' '+(y+5)+'q'+(s*8)+'-5 '+(s*19)+'-5','#4675a9',3);
            }
            line('M0-19V28','#9c743c',2);
            fill('M14-26 25-29V1L19-6 14 0Z',wash(gold,-25,0));
        },
        Shark({badge,fill,line,wash,eye}) {
            badge('M-21-10Q-13-24-24-36Q1-36 11-18Q21-18 34-7Q36-16 43-19Q39-4 43 15L30 7Q20 24-4 24L-17 36-18 21Q-54 15-39 1Q-31-6-21-10Z',wash(['#d8ffff','#6acfff','#2378db','#2837a3'],-38,23),ink);
            fill('M-39 2Q-15 7 22 5Q-6 33-36 13Q-43 9-39 2','#faf8ff');
            fill('M-34 5Q-23 10-6 5Q-15 28-34 5',ink);
            fill('M-30 7-25 13-22 8-18 14-15 8-12 12-9 6Z','#fff');
            eye(-21,-2,4.2);
            line('M-6-4-4 3M0-6 2 1',ink,2.7);
            fill('M-2 6 12 5 2 19-15 33Z',wash(blue,3,32));
            line('M-14-14Q-3-20 11-15','#b5ffff',3);
        },
        Ghost({badge,fill,line,wash,eye}) {
            badge('M-31-7C-30-48 27-50 31-9C50-16 44 6 33 9L37 33Q27 42 18 30Q6 47-3 31Q-19 43-24 29L-37 35-32 10C-47 8-49-17-31-7Z',wash(['#fffdf3','#ffffff','#dcf4ff','#af8af7']),plum);
            for (const s of [-1,1]) {
                eye(s*13,-9,5);
                fill(oval(s*21,1,6,3.3),'#ff92ac');
            }
            fill('M-8 1Q0 5 8 1C6 19-6 19-8 1',plum);
            fill('M-5 10Q0 6 5 10Q0 17-5 10','#ff6283');
            line('M-30 14-32 25 M25 15 27 25','#b4d9ff',3);
        },
        Basketball({ctx,badge,fill,line,gloss}) {
            const ball = oval(0,0,39);
            badge(ball,gloss(peach,0,0,39),cocoa);
            ctx.clip(ball);
            ctx.rotate(.53);
            line('M-40 0H40 M0-40V40 M-27-32Q6 0-27 32 M27-32Q-6 0 27 32','#ffdf69',5.2);
            line('M-40-1H40 M-1-40V40 M-27-33Q6-1-27 31 M27-33Q-6-1 27 31','#472132',4);
            fill('M-35 4Q-29-33 7-34Q-29-21-35 4','#fffde2bd');
        },
        Strawberry({badge,line,fill,gloss,wash}) {
            badge('M-1-24C-43-37-48 1-12 34Q0 45 12 34C48 1 43-37-1-24Z',gloss(['#ffadd6','#ff464c','#f21132','#a2063a'],0,0,35),berry);
            for (let row=0;row<3;row++) {
                const count = 4-row;
                for (let i=0;i<count;i++) {
                    const x=(i-(count-1)*.5)*13, y=row*13-2-Math.abs(x)*.21;
                    fill(oval(x,y+1.5,2.4,4,-x/33),'#ae163c');
                    fill(oval(x,y,2.3,3.6,-x/33),'#fff6aa');
                }
            }
            line('M-30-6Q-28-13-24-15','#ffecdd',3);
            badge('M-2-28-1-40 6-39 4-28Q16-34 29-25L14-22 23-15Q10-14 4-19L-2-9-7-19Q-15-14-24-15L-17-23-27-27Q-14-32-2-28Z',wash(mint,-37,-10),pine);
        },
        Shades({badge,fill,line,gloss,wash}) {
            badge(oval(0,0,39),gloss(gold,0,0,39));
            const glasses = 'M-37-12Q-20-16-3-11Q0-13 3-11Q20-16 37-12V-5L34-4Q31 15 12 6Q6 4 5-4H-5Q-6 4-12 6Q-31 15-34-4L-37-5Z';
            line(glasses,cocoa,2);
            fill(glasses,wash(['#4c345e','#161338'],-10,5));
            fill('M-30-2-23-10-16-10-27 2Z M-23 4-11-9-8-9-20 5Z M10-2 17-10 24-10 13 2Z M17 4 28-9 31-9 20 5Z','#8bdfff');
            line('M-13 16Q0 30 16 12',cocoa,4);
            line('M-25-20Q-14-32-3-32','#fff9dd',4);
        },
        Tree({badge,line,fill,gloss}) {
            badge('M-6 14-9 36H10L6 14Z','#b16328',cocoa);
            badge('M-18 18C-38 25-47-2-31-12Q-34-26-17-28C-3-48 17-37 20-27Q36-25 33-8C49 6 34 25 19 18Q0 32-18 18Z',gloss(mint,0,-8,36),pine);
            line('M0 32V-9M0 15-18 1M0 9 17-7',cocoa,6);
            line('M-1 31V-6 M-1 14-15 3 M0 7 15-6','#df9541',2.4);
            line('M-26-14Q-25-21-17-22 M-11-28Q-3-36 8-31','#eeff99',4);
            fill('M-20-11Q-7-11-8 2Q-20 0-20-11M10-16Q20-23 26-14Q19-8 10-16','#13884d');
        },
        Paint({ctx,badge,wash,gloss,line,fill,bead}) {
            ctx.rotate(-.35);
            const palette = new Path2D('M-39 6C-43-40 11-47 32-18C48 5 27 8 15 6C3 4 3 14 12 18C25 27 9 40-8 36Q-35 32-39 6Z');
            palette.moveTo(-7,9);
            palette.arc(-14,9,7,0,Math.PI*2,true);
            badge(palette,gloss(['#fff7bc','#ffd56c','#cf6937'],0,0,39),cocoa);
            for (const [x,y,paint] of [[-26,-7,blue],[-11,-20,ruby],[8,-17,mint],[-20,24,violet]]) bead(x,y,7,paint,cocoa);
            ctx.rotate(1.01);
            badge('M-6-4-4-35Q0-43 4-35L6-4Z',wash(ruby,-33,-4),cocoa);
            badge('M-5 0C-12 10-5 28-19 34C8 38 15 14 5 0Z',wash(violet,1,34),plum);
            fill('M-3 9Q3 23-11 30Q-1 24-3 9','#f5a7ff');
            line('M-6-10H6L7 4H-7Z',cocoa,4);
            fill('M-6-10H6L7 4H-7Z',wash(pearl,-10,4));
            line('M-5-2H5','#668dc8',2);
        },
        Guitar({ctx,badge,wash,fill,line,bead}) {
            ctx.translate(5,-5);
            ctx.scale(.91,.91);
            ctx.rotate(.72);
            badge('M-7-7C-19-11-26-3-22 10C-21 16-34 17-32 32C-30 60 30 60 32 32C34 17 21 16 22 10C26-3 19-11 7-7Z',wash(peach,-7,48),cocoa);
            fill('M-12-3Q-20-4-17 10Q-14 16-24 22Q-15 20-13 11Z','#fff1a6');
            line('M-23 28Q-24 40-12 42','#ffeb9e',3);
            badge('M-5 10V-29L-9-33V-46L9-46V-33L5-29V10Z',wash(['#f59339','#9b4329','#512333'],-42,10),cocoa);
            for (const x of [-11,11]) for (const y of [-43,-35]) bead(x,y,3);
            fill(oval(0,17,11),cocoa);
            line(oval(0,17,11),'#fff5a9',2.5);
            line('M-10 33H10',cocoa,5);
            line('M-2-39V33M2-39V33','#fffac5',1.6);
        },
        Octopus({badge,wash,gloss,fill,line,eye}) {
            const arms = 'M-20 5C-36 7-26 22-39 15C-48 12-41 34-24 26C-25 40-11 38-7 31C-5 44 6 44 8 32C18 41 25 31 24 26C41 34 48 12 39 15C26 22 36 7 20 5Z';
            badge(arms,wash(violet,4,39),plum);
            line('M-19 7Q-25 24-35 22 M19 7Q25 24 35 22 M1 30V35 M-12 23-17 30M12 23 17 30','#ffc1fb',3);
            badge(oval(0,-11,31,29),gloss(['#ffe6ff','#fd99fa','#c74be6','#6731bd'],0,-11,31),plum);
            for (const s of [-1,1]) {
                eye(s*13,-10,4.9);
                fill(oval(s*21,-1,5,3),'#ff5c93');
            }
            line('M-5-3Q0 5 5-3',plum,3);
            line('M-21-22Q-17-31-6-32','#fff9fc',4);
        },
        Mushroom({ctx,badge,gloss,fill,wash,line,eye}) {
            badge('M-15-2C-16 10-35 34-12 37Q0 40 12 37C35 34 16 10 15-2Z',wash(['#d26d36','#ffe9aa','#fff9d4','#ffb65b'],6,37),cocoa);
            for (const s of [-1,1]) {
                eye(s*8,24,3.2);
                fill(oval(s*14,29,4,2.1),'#ff8e6f');
            }
            line('M-3 29Q0 33 3 29',cocoa,1.8);
            const cap = 'M-39-5C-23-51 23-51 39-5C51 25-51 25-39-5Z';
            badge(cap,gloss(['#ffadb0','#ff4132','#e1122a','#901038'],0,-10,32),cocoa);
            ctx.clip(path(cap));
            for (const [x,y,r] of [[-25,-9,9],[-5,-28,8],[2,0,10],[24,-17,9],[34,5,7]]) {
                fill(oval(x,y,r,r+1),gloss(pearl,x,y,r));
            }
            line('M-32-14Q-26-27-11-31','#fffbd293',3);
        },
        Cat({badge,fill,line,gloss,eye}) {
            badge('M-33-5-33-34Q-33-40-27-37L-9-24Q0-27 9-24L27-37Q33-40 33-34L33-5C57 50-57 50-33-5Z',gloss(peach,0,-7,37),cocoa);
            for (const s of [-1,1]) {
                fill('M'+s*28+'-30v17l'+(-s*11)+'-9Z','#ee5970');
                fill(oval(s*7,15,11,10),'#fff3cb');
                eye(s*16,1,5);
                line('M'+s*25+' 8l'+s*16+'-4M'+s*24+' 14l'+s*15+' 4',cocoa,2.9);
            }
            fill('M-12-22-8-12-6-24Z M-3-24 0-9 3-24Z M6-24 8-12 12-22Z','#bc4517');
            line('M-4 8H4L0 12Z M0 12Q-3 20-9 16 M0 12Q3 20 9 16',cocoa,2.6);
        },
        Wave({badge,fill,line,wash}) {
            badge('M-42 22C-21 24-39-23 4-35Q32-41 40-13Q17-25 12-6C10 7 18 20 40 25C26 42-25 43-42 22Z',wash(['#a4ffff','#1edffe','#0d8ce4','#2435a9']),ink);
            fill('M-33 22C-15 21-29-20 12-29Q-14-20-12 5Q-13 22-33 22 M-8 30Q-4 17-7 7Q5 28 27 30Q11 35-8 30','#a2f8ff');
            badge('M-25-12Q-20-27-10-29Q-6-44 7-36Q19-45 26-32Q40-33 38-20Q47-13 38-6Q34-16 22-12Q12-4 9-14Q-2-11 2-22Q-7-14-11-21Z',wash(pearl,-27,-9),'#12599b');
            line('M-3-8Q-4 14 16 21','#ebffff',3);
            fill(oval(26,0,4),'#eeffff');
        },
        Compass({badge,fill,wash,gloss,line,repeat,bead}) {
            badge(oval(0,0,39),gloss(gold,0,0,39));
            fill(oval(0,0,32),gloss(pearl,0,0,32));
            line(oval(0,0,32),brass,2);
            repeat(12,i=>line('M0-29V'+(i%3 ? -26 : -21),ink,i%3 ? 2 : 3));
            const needle = 'M-10-5 19-31 10 6-19 31Z';
            line(needle,ink,4);
            fill(needle,wash(blue,4,30));
            fill('M-10-5 19-31 10 6Z',wash(ruby,-30,5));
            fill('M-10-5 19-31 0 0Z M10 6-19 31 0 0Z','#fffcf596');
            bead(0,0,6);
        },
        Pizza({ctx,badge,fill,wash,gloss,line}) {
            ctx.translate(-5,0);
            ctx.rotate(.32);
            badge('M-37-22Q0-44 37-22L25 1Q24 16 19 10L5 39Q0 45-4 38L-15 16V23Q-21 31-23 21L-24 2Z',wash(gold),cocoa);
            fill('M-29-18Q-6-29 29-18Q24-11 24 0L18-3Q12 17 1 33Q0 25-9 7L-18 13Q-18-5-29-18','#fff7a1');
            for (const [x,y,r] of [[-16,-8,7.5],[14,-12,8],[0,12,8]]) {
                line(oval(x,y,r),berry,2);
                fill(oval(x,y,r),gloss(['#ff8158','#f02219','#b31220'],x,y,r));
                fill(oval(x-1,y-3,2),'#ffbb67');
            }
            badge('M-38-18Q-44-22-38-30Q0-50 38-30Q44-22 38-18Q0-35-38-18Z',wash(peach,-39,-17),cocoa);
            line('M-31-29Q-3-41 29-30','#fff4ad',2.6);
        },
        Unicorn({badge,fill,wash,line,gloss,eye,gleam}) {
            badge('M-6-25Q-42-30-35 2Q-48 14-30 22Q-32 35-9 36L12 28 0-17Z',wash(['#ffdeff','#ff73cb','#8d47f8','#1074e5']),plum);
            line('M-26-10Q-36 1-21 13M-33 11Q-31 20-21 18 M-23 25Q-16 32-6 26','#ffc2ff',3);
            badge('M6-18 30-42 25-8Z',wash(gold,-40,-11));
            line('M20-31 27-27 M15-25 25-20',brass,2.5);
            badge('M-17-14Q-28-24-20-35Q-7-34-2-25Q21-21 24-4L37 7Q46 24 27 28L9 21 18 35Q2 43-14 32Q-21 21-17-14Z',gloss(pearl,5,-1,34),plum);
            fill('M-11-15Q11-18 14-7Q18-28-2-24Z',wash(ruby,-24,-12));
            fill('M-19-31Q-10-29-11-20Z','#ff8da8');
            fill(oval(6,11,6,3),'#ff96b6');
            eye(10,1,4.5);
            fill(oval(32,14,2.6),plum);
            gleam(-3,25,6);
        },
        Trophy({badge,fill,wash,line,gleam}) {
            for (const s of [-1,1]) {
                const handle = 'M'+(s*25)+'-24H'+(s*39)+'Q'+(s*40)+' 2 '+(s*16)+' 6';
                line(handle,'#fff5bf',12);
                line(handle,brass,9);
                line(handle,wash(gold,-23,4),5);
            }
            badge('M-27-34H27V-17Q26 8 6 13V22L16 27V32H-16V27L-6 22V13Q-26 8-27-17Z',wash(gold));
            fill('M-22-29H-14Q-13-2-8 4Q-21-4-22-29 M8 6Q18-1 17-29H23Q23-4 8 6','#fff6a1');
            line('M-26-30H26','#fffdb1',4);
            const star='M0-24 4-15 13-14 6-7 8 2 0-2-8 2-6-7-13-14-4-15Z';
            line(star,brass,3);
            fill(star,wash(ruby,-24,3));
            badge('M-21 26H21L24 37H-24Z',wash(['#995636','#5b251b'],26,36),cocoa);
            line('M-10 31H10','#ffdb50',4);
            gleam(-17,-22,7);
        }
    };
    const names = Object.keys(icons);
    function draw(ctx,index,x,y,size) {
        const paint = icons[names[index]];
        if (!paint) return;
        ctx.save();
        ctx.translate(x,y);
        ctx.scale(size/100,size/100);
        ctx.lineCap = ctx.lineJoin = 'round';
        paint(brushes(ctx));
        ctx.restore();
    }
    return {names,draw};
})();
