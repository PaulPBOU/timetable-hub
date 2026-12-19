// Landmarks in each pilot's cropped artwork. The chin separates the moving
// head from the scarf. Each eye and paw is positioned independently to keep
// the slight three-quarter turn of the original illustration.
window.PilotArt = (() => {
    const cast = [
        {
            name:'owl', chin:'M0 128 H61 L76 143 Q92 150 111 151 Q150 154 175 165 Q246 167 264 159 L299 127',
            eyes:[141,95,23,226,100,20], iris:'#ff9c17', fur:['#fff0df','#f4dac0'],
            mouth:[186,110,21,37,.04], bill:true,
            paws:[132,174,217,232,172,215,28], rim:[80,263,202], coat:'#a05529',
        },{
            name:'redPanda', chin:'M0 132 H55 L72 151 Q107 172 132 159 Q152 154 176 165 Q199 173 230 163 L269 159 L305 131',
            eyes:[146,92,16,231,84,14], iris:'#c87723', lid:'#fa6515', fur:['#fff9f3','#f9d6ca'],
            mouth:[193,106,35,48,-.09], nose:[201,96],
            paws:[138,176,216,240,174,215,29], rim:[80,265,202], coat:'#b33b13', glove:'#7e3217',
        },{
            name:'frog', chin:'M0 134 H65 L89 152 Q108 161 127 165 Q143 163 162 171 Q193 184 230 164 Q252 157 271 136 L293 121',
            eyes:[123,80,18,231,77,16], iris:'#a35a17', lid:'#c4e000', fur:['#fff4a5','#ffdf79'],
            mouth:[179,108,69,48,-.024], wide:true,
            paws:[130,175,216,232,175,213,29], rim:[80,264,202], coat:'#a6c000',
        },
        null, // Rabbit has separately articulated ears, paw pads and muzzle.
        {
            name:'otter', chin:'M0 135 H74 Q90 154 113 162 Q137 154 171 169 Q210 177 249 161 L298 118',
            eyes:[147,77,14,234,70,12], iris:'#98501e', lid:'#ca793e', fur:['#fff0d9','#f9d3ac'],
            mouth:[198,99,45,52,-.1], nose:[201,85],
            paws:[131,173,214,242,174,214,31], rim:[79,264,202], coat:'#a35024',
        },{
            name:'dragon', chin:'M0 153 H76 L91 156 Q103 158 126 165 Q172 179 193 173 Q231 174 256 141 L320 135',
            eyes:[141,91,16,234,83,13], iris:'#35b5aa', lid:'#c780f5', fur:['#f8c2e4','#ffd3b0'],
            mouth:[192,113,48,47,-.105], wide:true,
            paws:[134,186,222,239,186,222,27], rim:[81,263,210], coat:'#a264e1', belly:'#ffdf9d',
            wings:['M90 109 Q79 129 94 143 L78 172 H0 V45 H61 Q73 70 90 79Z','M255 71 L276 95 L263 128 L268 146 L329 162 V35 H261Z'],
        },{
            name:'polarBear', chin:'M0 128 H60 Q74 151 104 163 Q139 161 156 168 Q192 181 235 161 L275 137 L300 113',
            eyes:[132,81,15,223,74,13], iris:'#629ac3', fur:['#fff8f3','#f5dfe5'],
            mouth:[184,99,39,53,-.085], nose:[185,91],
            paws:[128,178,222,235,179,222,32], rim:[82,267,207], coat:'#f1dfe3',
        },{
            name:'penguin', chin:'M0 129 H72 Q85 160 128 159 Q196 167 243 160 L279 140 L300 118',
            eyes:[132,87,16,228,87,14], iris:'#5089bd', fur:['#fff7eb','#f6dcdb'],
            mouth:[184,99,28,41,.01], bill:true,
            paws:[130,171,210,238,171,210,29], rim:[79,264,201], coat:'#302c41', belly:'#fff4e7',
        },
        {
            name:'cat', chin:'M0 136 H50 Q83 168 117 165 Q144 157 163 168 Q181 177 209 163 L239 160 L294 133',
            eyes:[134,94,18,220,83,16], iris:'#56af89', fur:['#fff6e9','#f2d6c4'],
            mouth:[184,109,32,43,-.096], nose:[185,101],
            paws:[131,176,217,223,174,215,29], rim:[77,262,201], coat:'#e5bea1', glove:'#fff2e5',
        },{
            name:'husky', chin:'M0 125 H50 L78 157 L105 173 Q130 163 157 174 Q184 193 216 177 L249 175 L314 136',
            eyes:[142,99,18,227,92,15], iris:'#389fec', fur:['#fff5ec','#f1d9cc'],
            mouth:[192,119,35,51,-.072], nose:[199,111],
            paws:[140,185,226,235,185,226,28], rim:[80,261,211], coat:'#596688', belly:'#ffede0',
        },{
            name:'tiger', chin:'M0 130 H48 L79 155 L112 164 Q140 153 157 163 Q194 188 226 163 L248 161 L299 132',
            eyes:[129,92,19,230,74,14], iris:'#d98623', lid:'#ffa731', fur:['#fff3dc','#f3d4bd'],
            mouth:[190,107,46,56,-.13], nose:[197,98],
            paws:[137,178,226,240,178,225,30], rim:[81,265,205], coat:'#f7a333', belly:'#ffecdb',
        },{
            name:'panda', chin:'M0 128 H57 Q63 153 98 164 Q126 155 161 172 Q186 188 225 166 L248 163 L296 130',
            eyes:[138,91,13,217,84,12], iris:'#ac7552', lid:'#35222b', fur:['#fff6f0','#f4dcd0'],
            mouth:[182,108,32,50,-.1], nose:[183,100],
            paws:[130,178,218,235,177,218,32], rim:[80,265,204], coat:'#312632', belly:'#fff5ec',
        },{
            name:'axolotl', chin:'M0 138 L32 140 L45 157 H71 L90 151 Q112 172 123 168 Q144 167 164 176 Q192 187 224 165 L240 164 L269 157 L303 158',
            eyes:[123,95,15,231,82,13], iris:'#984277', fur:['#ffdfeb','#ffb9c9'],
            mouth:[181,107,45,47,-.112], wide:true,
            paws:[129,181,220,222,180,220,30], rim:[82,261,203], coat:'#ff98b5',
            wings:['M86 56 Q64 98 83 140 L49 167 L0 155 V12 H87Z','M243 54 Q291 104 236 149 L277 161 L310 156 V5 H236Z'],
        },{
            name:'retriever', chin:'M0 157 L55 155 L81 160 Q92 167 114 166 Q134 155 161 168 Q182 185 218 169 L252 157 L315 152',
            eyes:[133,88,17,225,74,14], iris:'#ac5917', lid:'#ffcc68', fur:['#ffe5ab','#ffd27b'],
            mouth:[191,109,44,54,-.105], nose:[198,100],
            paws:[133,181,221,230,181,221,32], rim:[81,262,204], coat:'#e79a35', belly:'#ffdda3',
            wings:['M93 44 Q70 115 85 165 H0 V34Z','M242 40 Q275 77 259 139 L317 154 V26Z'],
        },{
            name:'koala', chin:'M0 148 H65 Q85 166 107 167 Q136 154 157 168 Q185 180 214 164 L242 162 L314 149',
            eyes:[119,93,16,222,82,14], iris:'#ae6830', lid:'#d1c6d2', fur:['#fff1ed','#f4d9d4'],
            mouth:[177,114,35,43,-.07], nose:[179,111],
            paws:[127,178,215,221,178,215,28], rim:[78,260,203], coat:'#a99db2', belly:'#eee0e7',
            wings:['M102 20 Q69 66 68 131 L89 160 L0 147 V6Z','M223 13 Q273 72 262 123 L237 157 L319 144 V0Z'],
        },{
            name:'triceratops', chin:'M0 127 H51 Q85 160 103 172 Q131 163 149 178 Q179 202 222 176 L250 164 L300 141',
            eyes:[126,108,15,218,103,13], iris:'#ba7c2b', lid:'#c8de26', fur:['#f9ee9d','#f2d66a'],
            mouth:[177,128,40,47,-.065], wide:true,
            paws:[129,185,225,228,185,225,30], rim:[80,259,210], coat:'#92b431', belly:'#ffe997',
        }
    ];

    const { PI } = Math;
    function oval(ctx,x,y,w,h,fill) {
        ctx.beginPath();
        ctx.ellipse(x,y,w,h,0,0,2*PI);
        ctx.fillStyle = fill;
        ctx.fill();
    }
    function shade(ctx,a,b,...colors) {
        const g = ctx.createLinearGradient(0,a,0,b);
        colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
        return g;
    }
    function layer(w,h) {
        const canvas = document.createElement('canvas');
        canvas.width=w;
        canvas.height=h;
        const ctx=canvas.getContext('2d');
        ctx.lineJoin=ctx.lineCap='round';
        return ctx;
    }

    // Build a closed mouth in the local frame of the muzzle, preserving
    // the tilt of the nose and the pale fur along the chin.
    function mouth(ctx,d) {
        const [x,y,w,h,tilt] = d.mouth;
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(tilt);
        ctx.beginPath();
        ctx.moveTo(-w-6,1);
        ctx.bezierCurveTo(-w-6,-17,w+6,-17,w+6,1);
        ctx.bezierCurveTo(.77*w,h+24,-.7*w,h+24,-w-6,1);
        const [cream,shadow]=d.fur;
        const g=ctx.createLinearGradient(0,-12,0,h+11);
        g.addColorStop(0,cream+'00');
        g.addColorStop(.105,cream);
        g.addColorStop(.39,cream);
        g.addColorStop(.84,shadow);
        g.addColorStop(1,shadow+'00');
        ctx.save();
        ctx.fillStyle=g;
        ctx.filter='blur(2.1px)';
        ctx.fill();
        ctx.restore();
        if (d.bill) {
            ctx.beginPath();
            ctx.moveTo(-w*.83,-1);
            ctx.quadraticCurveTo(0,-8,w*.83,-1);
            ctx.quadraticCurveTo(2,29,-w*.83,-1);
            ctx.fillStyle=shade(ctx,0,14,'#dc6911','#ffbe12','#ea7814');
            ctx.strokeStyle='#893d11';
            ctx.lineWidth=2;
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(-w*.88,-1);
            ctx.quadraticCurveTo(-3,-25,w*.88,-1);
            ctx.quadraticCurveTo(0,-6,-w*.88,-1);
            ctx.fillStyle=shade(ctx,-13,0,'#fff39a','#ffbd10','#f48a0c');
            ctx.fill();
        } else {
            const mid=d.nose ? d.nose[0]-x : 0;
            const size=d.wide ? w*.49 : w*.51;
            ctx.lineWidth=d.wide ? 3.1 : 2.7;
            ctx.strokeStyle=d.wide ? '#71351e' : '#53271d';
            ctx.beginPath();
            if (d.nose) {
                ctx.moveTo(mid,d.nose[1]-y);
                ctx.lineTo(mid,0);
                ctx.moveTo(mid-size,2);
                ctx.quadraticCurveTo(mid-.54*size,7,mid,0);
                ctx.quadraticCurveTo(mid+.54*size,7,mid+size,2);
            } else {
                ctx.moveTo(-size,0);
                ctx.quadraticCurveTo(0,7,size,0);
            }
            ctx.stroke();
        }
        ctx.restore();
    }
    function socket(ctx,d,x,y,r) {
        const tint=d.lid || d.fur[0];
        const halo=ctx.createRadialGradient(x,y,r*1.11,x,y,r*1.65);
        halo.addColorStop(0,tint);
        halo.addColorStop(1,tint+'00');
        ctx.save();
        ctx.translate(x,y);
        ctx.scale(1,.86);
        ctx.translate(-x,-y);
        oval(ctx,x,y,r*1.74,r*1.74,halo);
        ctx.restore();
    }

    function eye(ctx,d,x,y,r,look,up,open) {
        ctx.save();
        ctx.translate(x,y);
        ctx.scale(r,r);
        ctx.strokeStyle=d.name==='panda' ? '#160f18' : '#351715';
        ctx.lineWidth=.18;
        const y0=.11+.11*(1-open);
        ctx.beginPath();
        ctx.moveTo(-1,y0);
        ctx.bezierCurveTo(-.82,y0-1.36*open-.45*(1-open),.69,y0-1.4*open-.45*(1-open),1,y0-.07);
        if (open>.025) {
            ctx.save();
            ctx.bezierCurveTo(.9,y0+1.03*open-.45*(1-open),-.8,y0+1.06*open-.45*(1-open),-1,y0);
            ctx.closePath();
            ctx.fillStyle=d.name==='panda'?'#462d32':'#fffaf3';
            ctx.fill();
            ctx.lineWidth=.115;
            ctx.stroke();
            ctx.clip();
            const u=.315*look, v=-.03-.2*up;
            oval(ctx,u,v,.89,1,shade(ctx,-.82,.8,'#21121c','#4a2124',d.iris));
            oval(ctx,u,v-.105,.67,.73,'#180f17');
            oval(ctx,u-.28,v-.45,.235,.239,'#fff');
            oval(ctx,u+.32,v+.09,.101,.105,'#fff5d6');
            ctx.restore();
            ctx.beginPath();
            ctx.moveTo(-1,y0);
            ctx.bezierCurveTo(-.82,y0-1.36*open-.45*(1-open),.69,y0-1.4*open-.45*(1-open),1,y0-.07);
        }
        ctx.stroke();
        ctx.restore();
    }

    // Pre-cut the articulated pieces once, even when a class uses the
    // same pilot many times. The rope fittings and rail always stay put.
    function prepare(index,source) {
        const d=cast[index];
        const {width:w,height:h}=source;
        const [left,right,top]=d.rim;
        const headEdge=new Path2D(d.chin+' V0 H0 Z');
        const head=layer(w,200);
        head.save();
        head.clip(headEdge);
        const edges = {5:[0,317],6:[8,292],9:[3,298],14:[0,313]};
        const [from,to] = edges[index] || [0,w];
        head.drawImage(source,from,0,to-from,200,from,0,to-from,200);
        head.restore();
        const wings=d.wings?.map(path=>{
            const wing=layer(w,175);
            const mask=new Path2D(path);
            // Leave an overlap at the hinge as the ear or wing rotates.
            wing.fill(mask);
            wing.lineWidth=index===13 ? 33 : 14;
            wing.stroke(mask);
            wing.globalCompositeOperation='source-in';
            wing.drawImage(head.canvas,0,0);
            head.globalCompositeOperation='destination-out';
            head.fill(mask);
            head.globalCompositeOperation='source-over';
            return wing.canvas;
        });
        const idle=layer(w,200);
        idle.drawImage(head.canvas,0,0);
        mouth(idle,d);
        if (index===14) {
            // The koala's nose overlaps the top of its smile.
            idle.save();
            idle.clip(new Path2D('M156 96 Q157 65 178 68 Q200 72 200 103 C198 119 151 122 156 96Z'));
            idle.drawImage(source,0,0);
            idle.restore();
        }
        socket(idle,d,...d.eyes.slice(0,3));
        socket(idle,d,...d.eyes.slice(3));
        // Follow the leading fold from the loose end into the knot,
        // clear of ears, low cheeks, and the top corner of the basket.
        const edgesOfFold=[
            [45,133,161],[43,140,165],[64,141,167],null,
            [48,141,165],[68,150,171],[56,139,166],[60,139,165],
            [50,139,167],[52,148,174],[46,141,167],[39,142,168],
            [48,152,170],[49,154,174],[59,145,170],[52,151,177]
        ];
        const [tip,upper,end]=edgesOfFold[index];
        const tail=layer(128,226);
        const edge='M0 '+upper+' H'+tip+' L103 '+end+' L128 '+(end+4);
        tail.clip(new Path2D(edge+' L90 189 Q78 192 65 205 L58 226 H0 Z'));
        tail.drawImage(source,0,0);
        tail.globalCompositeOperation='destination-out';
        tail.fill(headEdge);
        // Exclude loose fibres from the cheeks and the near paw.
        tail.lineWidth=4;
        tail.stroke(headEdge);
        const rail=layer(w,h);
        rail.save();
        rail.beginPath();
        rail.rect(55,top-1,w-55,h-top+1);
        rail.clip();
        rail.drawImage(source,0,0);
        rail.restore();
        rail.clearRect(54,top-1,index===15 ? 6 : 10,h-top+1);
        rail.beginPath();
        rail.roundRect(left,top,right-left,22,9);
        rail.fillStyle=shade(rail,top,top+22,'#8d3a10','#e99335','#c1641e','#934415','#612509');
        rail.fill();
        rail.strokeStyle='#713411';
        rail.lineWidth=1.4;
        rail.stroke();
        rail.beginPath();
        rail.moveTo(left+9,top+4);
        rail.quadraticCurveTo((right+left)/2,top+1,right-8,top+4);
        rail.strokeStyle='#ffca72';
        rail.lineWidth=1.8;
        rail.stroke();

        const paws=[0,3].map(k=>{
            const [x,a,b]=d.paws.slice(k,k+3);
            const r=d.paws[6], height=b-a;
            const p=layer(2*r,height);
            p.beginPath();
            p.moveTo(0,height*.61);
            p.bezierCurveTo(0,height*.28,r*.42,0,r,0);
            p.bezierCurveTo(r*1.65,0,r*2,height*.36,r*2,height*.63);
            p.bezierCurveTo(r*2,height*1.12,0,height*1.12,0,height*.61);
            p.closePath();
            p.strokeStyle='#723f2f';
            p.lineWidth=2;
            p.stroke();
            p.clip();
            p.drawImage(source,r-x,-a);
            p.strokeStyle='#592c2399';
            p.stroke();
            return {image:p.canvas,x,y:(a+b)/2};
        });
        const cloth=tail.getImageData(44,141,1,69).data;
        const threads=[];
        for(let i=0;i<cloth.length;i+=4) {
            if(cloth[i+3]>244) threads.push([...cloth.slice(i,i+3)]);
        }
        const light=rgb=>rgb[0]+rgb[1]+rgb[2];
        threads.sort((a,b)=>light(a)-light(b));
        const scarf=[.1,.75,.95,.56,.13].map(f=>{
            const color=threads[Math.floor(f*threads.length)];
            return color ? 'rgb('+color.join(',')+')' : d.coat;
        });
        return {d,head:head.canvas,idle:idle.canvas,tail:tail.canvas,rail:rail.canvas,paws,scarf,wings};
    }
    return {prepare,eye,shade,oval};
})();
