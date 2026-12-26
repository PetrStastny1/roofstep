/*
 * ROOFSTEP / Atelier of Small Machines
 * Original vector-painted dioramas. All measurements in logical CSS pixels;
 * metalwork is drawn in a 100-unit miniature workshop coordinate system.
 */
const TAU=Math.PI*2, PI=Math.PI, clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n)), lerp=(a,b,f)=>a+(b-a)*f;
const loc=p=>p[0]+','+p[1], same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
const ticket=['#ff856d','#92eaff','#ffd669','#ecacff','#a2ec7b','#ffabd2'];
const paint=['#ffc638','#e6955d','#65daca','#f2e6c3','#90c88b','#e89c98','#689bde','#ffd45e'];
// daylight sky, horizon, distance, distant stone, sunlit facade, shadow, lit roof, roof, brass
const dyes=[
 ['#78cfe2','#fff0bd','#68bcbc','#95c1ba','#f3d9a3','#a97862','#e78d66','#bf654e','#ffdb83'],
 ['#94c6d6','#fbe6cf','#9faeae','#baa99a','#d7a47e','#9f685c','#a0b8b6','#648e96','#f4c783'],
 ['#78a6af','#f6d4a9','#a8aba0','#9c9b83','#db9d6d','#885f51','#a4b9af','#6c9395','#ffd196'],
 ['#68c4d2','#e1efc9','#62acae','#83a9a4','#d6ae77','#906b59','#bad1ae','#87a99e','#f2c385'],
 ['#a4d5ec','#fff1e0','#b3c9ce','#8aa6b2','#ebbd87','#8c695a','#f7f5de','#b5d5d9','#e9c390'],
 ['#97bdcd','#f7decf','#94b0bc','#9cabaf','#cedbd4','#67828b','#b6ddce','#84aaa9','#ffca8c']
];
function hash(s){let h=2166136261; for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function rng(h){return()=>((h=(Math.imul(h,1664525)+1013904223)>>>0)/4294967296)}
function path(c,pts,fill,stroke,width=1,close=true){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);if(close)c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function line(c,x,y,xx,yy,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function circ(c,x,y,r,fill,stroke,w=1){c.beginPath();c.arc(x,y,Math.max(.01,r),0,TAU); if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function ell(c,x,y,w,h,fill,stroke,lw=1){c.beginPath();c.ellipse(x,y,Math.max(.01,w),Math.max(.01,h),0,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
function rr(c,x,y,w,h,r,fill,stroke,lw=1){
 r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
 if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function grad(c,x,y,xx,yy,stops){const g=c.createLinearGradient(x,y,xx,yy);for(let i=0;i<stops.length;i++)g.addColorStop(i/(stops.length-1),stops[i]);return g}
function glow(c,x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');rect(c,x-r,y-r,2*r,2*r,g)}
function bolt(c,x,y,r=1.5){circ(c,x,y+.55,r+.45,'#344442');circ(c,x,y,r,'#c89d60');circ(c,x-r*.28,y-r*.31,r*.37,'#ffdea0')}
function metal(c,x,y,w,h){rr(c,x,y+1,w,h,1.3,'#334449');rr(c,x,y,w,h,1.3,grad(c,x,y,x,y+h,['#ddbc86','#7e7159','#a58c64']))}
function finial(c,x,y,h,s=1){line(c,x,y,x,y-h,'#333f49',2*s);line(c,x-1*s,y-1*s,x-1*s,y-h+1*s,'#ceb584',.8*s);circ(c,x,y-h,1.4*s,'#e3c484')}
function wheel(c,x,y,r,col='#aa9674'){circ(c,x,y+1,r+.8,'#283f44');circ(c,x,y,r,col);circ(c,x,y,r*.79,'#475555');for(let i=0;i<8;i++){const a=i*TAU/8;line(c,x,y,x+Math.cos(a)*r*.77,y+Math.sin(a)*r*.77,col,r*.16)}bolt(c,x,y,r*.23)}
function ticketMark(c,x,y,r,s,col){
 s=((s||0)%6+6)%6;c.save();c.translate(x,y);c.scale(r,r);c.fillStyle=col;c.strokeStyle=col;c.lineWidth=.25;c.lineCap='round';c.lineJoin='round';
 if(s===0){path(c,[0,-1,.87,0,0,1,-.87,0],col);line(c,-.38,.05,-.02,-.48,'#ffffff90',.16)}
 else if(s===1){c.beginPath();c.arc(.04,-.02,.92,.79,4.76);c.bezierCurveTo(-.52,-.03,.22,.52,.71,.56);c.closePath();c.fill()}
 else if(s===2){circ(c,0,0,.49,col);for(let i=0;i<7;i++){const a=i*TAU/7;line(c,Math.cos(a)*.69,Math.sin(a)*.69,Math.cos(a)*.99,Math.sin(a)*.99,col,.20)}}
 else if(s===3){for(let i=0;i<3;i++){let a=i*TAU/3-PI/2;circ(c,Math.cos(a)*.43,Math.sin(a)*.43,.47,col)}path(c,[0,-.05,-.13,.97,.25,.97],col)}
 else if(s===4){c.beginPath();c.moveTo(-.67,.76);c.quadraticCurveTo(-1,-.68,.78,-.91);c.quadraticCurveTo(1,.46,-.67,.76);c.fill();line(c,-.62,.75,.49,-.50,'#224a47',.15)}
 else{path(c,[0,-1,.29,-.27,.94,0,.28,.26,0,1,-.25,.25,-.94,0,-.27,-.28],col)}
 c.restore();
}
function pipeStack(c,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);ell(c,2,1.5,5,2,'#263f4290');rr(c,-3.3,-10,6.6,11,1,grad(c,-3,-5,4,-5,['#66706e','#aea28b','#515b58']));rect(c,-3.4,-3.7,7,.8,'#4e585b');ell(c,0,-10,4.4,1.9,'#d0bea1','#4d5451',.7);ell(c,0,-10.1,2.95,.95,'#3b4a4b');c.restore()
}
function shed(c,x,y,s,d,p){
 c.save();c.translate(x,y);c.scale(s,s);
 path(c,[-12,-2,7,-4,12,0,11,8,-9,9],p[5],'#30464a',.6);
 path(c,[-13,-2,-6,-10,7,-11,13,-1,1,1],p[7],'#38494c',.8);
 path(c,[-13,-2,-6,-10,7,-11,1,-2],p[6]);for(let i=-9;i<3;i+=3)line(c,i,-3,i+5,-10,'#fbedd554',.7);
 rr(c,2,1,5,5,.3,'#302f30');rect(c,2.7,1.7,3.8,2.6,p[8]);line(c,4.6,1.4,4.6,5,'#625952',.8);
 metal(c,-9,5,5,1.2);c.restore();
}
function clockFace(c,x,y,r){circ(c,x,y+.7,r+1.4,'#424e50');circ(c,x,y,r+1,'#bd956c');circ(c,x,y,r,'#e8dbc1');for(let i=0;i<12;i++){let a=TAU*i/12;line(c,x+Math.sin(a)*r*.80,y+Math.cos(a)*r*.80,x+Math.sin(a)*r*.94,y+Math.cos(a)*r*.94,'#475864',.7)}
 line(c,x,y,x-r*.44,y-r*.18,'#394851',1);line(c,x,y,x+r*.23,y-r*.60,'#394851',.8);circ(c,x,y,1,'#725244')
}
// Original miniature panoramic backdrops. Large distinguishable silhouettes, low
// contrast behind the board; all architecture is cached once per route/resize.
function thick(c,points,col,width){path(c,points,null,col,width,false)}
function sail(c,x,y,k,flip=false){
 c.save();c.translate(x,y);c.scale(flip?-k:k,k);
 path(c,[-19,0,20,0,15,4,-12,5], '#718780');line(c,0,0,0,-27,'#607e7c',1.2);
 path(c,[-1,-26,-1,-2,-15,-2],'#fff4cf','#9bafa3',.6);path(c,[2,-20,12,-4,2,-3],'#dc9977');line(c,-20,7,18,7,'#f2edbf',1);c.restore();
}
function ridge(c,w,h,top,amp,segs,ink,seed,snow=false){
 const r=rng(seed),pts=[],step=w/segs;for(let i=-1;i<=segs+1;i++)pts.push(i*step,top+(r()-.47)*amp);
 path(c,[...pts,w+step,h,-step,h],ink);
 if(snow)for(let i=2;i<pts.length-3;i+=2){if(pts[i+1]<pts[i-1]&&pts[i+1]<pts[i+3]){const xx=pts[i],yy=pts[i+1],a=lerp(pts[i-2],xx,.62),bb=lerp(pts[i-1],yy,.62),v=lerp(pts[i+2],xx,.55),z=lerp(pts[i+3],yy,.55);path(c,[a,bb,xx,yy,v,z,xx+step*.16,yy+amp*.12,xx+step*.06,yy+amp*.16,xx-step*.03,yy+amp*.08,xx-step*.18,yy+amp*.15],'#f4f3df')}}
}
function paving(c,w,h,base,p,R){
 rect(c,0,base,w,h-base,grad(c,0,base,0,h,[p[3],p[2]]));
 for(let k=0;k<8;k++){let yy=lerp(base,h,Math.pow(k/8,1.35));line(c,0,yy,w,yy,'#fff2c117',1)}
 for(let i=0;i<32;i++){const x=R()*w,y=base+(h-base)*R();ell(c,x,y,3+R()*17,.55,'#fff8df55')}
}
function harbourTower(c,x,y,k,p){
 c.save();c.translate(x,y);c.scale(k,k);path(c,[-13,0,-7,-75,6,-75,14,0], '#e8d7b4','#8a9e9c',.8);
 path(c,[-10,-37,10,-32,7,-54,-9,-59],'#bd806f');path(c,[1,-74,6,-75,14,0,7,0],'#738e893c');
 rr(c,-8,-83,16,10,1,'#667d79');rect(c,-5,-82,10,6,'#ffe9a8');
 path(c,[-11,-83,0,-94,11,-83],'#ad7863');line(c,0,-94,0,-99,'#687d78',1);
 for(let i=0;i<4;i++)line(c,-6+i*4,-83,-6+i*4,-76,'#667977',.8);
 rr(c,-11,-74,22,2.7,.6,'#6a8781');line(c,-11,-77,-11,-74,'#71857f',.7);line(c,11,-77,11,-74,'#71857f',.75);line(c,-11,-77,11,-77,'#71857f',.7);
 rr(c,-2, -18,4,8,2,'#809496');ell(c,0,0,18,2,'#98a590');c.restore()
}
function basilica(c,x,y,k){
 c.save();c.translate(x,y);c.scale(k,k);
 for(let q=-1;q<=1;q++){const z=q*20,dy=q===0?-14:0;rect(c,z-10,dy-40,20,54,'#b99177');path(c,[z-13,dy-40,z-13,dy-43,z-8,dy-47,z-5,dy-54,z-2,dy-58,z,dy-68,z+2,dy-58,z+5,dy-54,z+8,dy-47,z+13,dy-43,z+13,dy-40],'#789a95');line(c,z,dy-68,z,dy-74,'#6a8c88',1);for(let j=-1;j<2;j++)rr(c,z+j*5-1.6,dy-35,3.2,9,1.5,'#867e70');}
 c.restore()
}
function liftingCrane(c,x,y,kk,mir=false){
 c.save();c.translate(x,y);c.scale(mir?-kk:kk,kk);
 const col='#708b88',light='#b8b8a0';path(c,[-12,0,-4,-57,0,-58,11,0,7,0,-2,-39,-7,0],col);
 path(c,[-19,-48,-22,-55,34,-75,39,-73,-12,-46],col);line(c,-19,-54,36,-73,light,1.1);line(c,32,-72,32,-42,col,1);rect(c,27,-42,10,5,col);rr(c,-9,-60,11,8,1,col);for(let i=0;i<4;i++)line(c,-5,-39+i*8,4,-32+i*8,light,.8);
 c.restore()
}
function backdrop(c,w,h,d,p,sz,seed){
 const R=rng(seed^87193),S=clamp(Math.min(w/440,h/330),.62,2.4),horizon=h*.56;
 rect(c,0,0,w,h,grad(c,0,0,0,h,[p[0],p[1],p[2]]));
 // Oversized matte sun and soft low clouds, like a lithographed travel poster.
 const sunX=w*(d===1||d===3?.22:.76),sunY=h*.19;
 glow(c,sunX,sunY,Math.max(58,h*.35),'#fff4c18c');circ(c,sunX,sunY,Math.min(w,h)*.093,'#fff3c9');
 for(let i=0;i<8;i++){const x=w*R(),y=h*(.04+R()*.31),l=(18+28*R())*S;c.save();c.globalAlpha=.2+R()*.18;c.beginPath();c.moveTo(x-l,y);c.bezierCurveTo(x-l*.99,y-l*.16,x-l*.76,y-l*.19,x-l*.53,y-l*.12);c.bezierCurveTo(x-l*.36,y-l*.48,x+l*.04,y-l*.43,x+l*.17,y-l*.24);c.bezierCurveTo(x+l*.5,y-l*.38,x+l*.56,y-l*.08,x+l*.72,y-l*.09);c.quadraticCurveTo(x+l*.98,y-l*.09,x+l,y);c.fillStyle='#fffae9';c.fill();c.restore()}
 if(d===0||d===3){
 ridge(c,w,h,h*.45,h*.13,13,'#c7cdbc',seed);ridge(c,w,h,h*.49,h*.12,15,'#a4bdac',seed+5);
 paving(c,w,h,horizon,p,R);
 for(let k=0;k<70;k++){const x=w*R(),y=horizon+(h-horizon)*R();line(c,x,y,x+(4+R()*24)*S,y,'#e1ecd075',.7)}
 // The pier is diagonal; backgrounds never suggest interactive roof sockets.
 path(c,[0,h*.68,w*.28,h*.57,w*.30,h*.582,0,h*.718], '#8f9b86');
 if(d===0){harbourTower(c,w*.12,h*.633,S*.93,p);sail(c,w*.86,h*.68,S*.87);sail(c,w*.31,h*.565,S*.34,true)}
 else {liftingCrane(c,w*.14,h*.61,S*1.04);liftingCrane(c,w*.83,h*.59,S*.76,true);for(let i=0;i<7;i++){const x=w*.07+i*S*9;rect(c,x,h*.735-i%3*S*4,S*9,S*5,i%2?'#a59b79':'#b28e78')}path(c,[w*.02,h*.746,w*.36,h*.732,w*.32,h*.763,w*.06,h*.775],'#698887')}
 }else if(d===4){
 ridge(c,w,h,h*.29,h*.44,9,'#a6bdc6',seed^991,true);ridge(c,w,h,h*.43,h*.44,8,'#85a2ac',seed^412,true);ridge(c,w,h,h*.61,h*.19,15,'#afc2c1',seed^22);
 paving(c,w,h,h*.68,p,R);
 for(let i=0;i<40;i++){const x=w*R(),y=h*(.57+R()*.2),k=(4+R()*11)*S;path(c,[x-k*.48,y,x-k*.21,y-k*.51,x-k*.34,y-k*.49,x,y-k*1.4,x+k*.31,y-k*.48,x+k*.19,y-k*.48,x+k*.49,y],i%3?'#8aa5a4':'#729598')}
 for(let a=0;a<2;a++){c.beginPath();c.moveTo(-2,h*.33+a*2);c.quadraticCurveTo(w*.50,h*.64+a*2,w+2,h*.21+a*2);c.strokeStyle='#7d9696';c.lineWidth=.85;c.stroke()}
 }else{
 ridge(c,w,h,h*.39,h*.12,13,'#b7bfb1',seed+1);
 for(let layer=0;layer<2;layer++){const by=h*(.54+layer*.145),u=S*(layer?25:15),col=layer?p[3]:'#adb6ab';for(let x=-u;x<w+u;){const bw=u*(.62+R()*.96),bh=u*(.35+R()*1.7),y=by-bh;rect(c,x,y,bw,bh+h,col);
 if(d===1){const h2=bw*(.36+R()*.36);path(c,[x-1,y+1,x+bw*.48,y-h2,x+bw+1,y+1],layer?'#9b9d91':col); for(let j=0;j<3;j++)rr(c,x+bw*(.18+.26*j),y+bh*.22,bw*.09,bh*.21,1,'#d9cdb47c');}
 else if(d===2){path(c,[x,y+1,x,y-bw*.24,x+bw*.48,y-bw*.51,x+bw*.5,y-bw*.24,x+bw,y-bw*.55,x+bw,y+1],col);
 if(R()<.56){rect(c,x+bw*.24,y-bw*1.15,bw*.14,bw*1.21,col);for(let j=0;j<3;j++)rect(c,x+bw*.23,y-bw*(1.12-.24*j),bw*.16,bw*.09,'#e6c5a54f')}}
 else {rr(c,x+bw*.1,y-bw*.19,bw*.8,bw*.38,bw*.13,col);if(R()<.48){rect(c,x+bw*.45,y-bw*.96,bw*.08,bw*.88,col);ell(c,x+bw*.49,y-bw*.65,bw*.30,bw*.095,col)}for(let j=0;j<3;j++)rect(c,x+bw*.16,y+bh*(.2+.22*j),bw*.68,1.2,'#d6dcd380')}
 x+=bw*.97}}
 if(d===1)basilica(c,w*.17,h*.60,S*1.22);
 if(d===2){for(let q=0;q<3;q++){const x=w*.77+q*12*S,y=h*.60,H=(67-q%2*20)*S;path(c,[x-5*S,y,x-2*S,y-H,x+3*S,y-H,x+7*S,y], '#9f8c78');for(let j=0;j<3;j++)rect(c,x-2.8*S,y-H+4*S+j*9*S,6*S,2.4*S,'#d3b798')}}
 if(d===5){const x=w*.84,y=h*.63,k=S*1.20;path(c,[x-9*k,y,x-2*k,y-86*k,x+2*k,y-86*k,x+12*k,y],'#7e99a3');for(let j=0;j<5;j++)ell(c,x,y-(76-j*12)*k,(5+j*3)*k,3*k,j%2?'#b8c5bb':'#819da6');circ(c,x,y-86*k,2.7*k,'#ebdbad')}
 }
 // Atmospheric matte beneath the active roofs: lighten rather than vignette to black.
 rect(c,0,h*.48,w,h*.52,grad(c,0,h*.48,0,h,['#efdfbc00',p[1]+'25',p[2]+'33']));
}
function machine(c,d,x,y,t,p){
 c.save();c.translate(x,y);
 if(d===0){
 if(t%3===0){shed(c,0,0,.62,d,p);finial(c,2,-6,5,.65)}else if(t%3===1){pipeStack(c,0,0,.76);pipeStack(c,5,1,.48)}else{
 path(c,[-6,0,-6,-5,0,-11,6,-5,6,0],p[5],'#314748',.7);path(c,[-7,-5,0,-12,7,-5,5,-4,0,-9,-5,-4],p[6]);rr(c,-2.7,-5.7,5.4,5.7,.7,'#332e2b');rect(c,-2,-5,4,3.8,'#e5be82');line(c,0,-5,0,-.8,p[5],.7)}
 }else if(d===1){
 if(t%2){ell(c,0,0,7,3,'#334d48');path(c,[-7,-1,-5,-8,0,-13,5,-8,7,-1],grad(c,-6,0,6,0,['#678c70','#b3c290','#518781']),'#496762',.8);line(c,0,-12,0,-1,'#e2cb92',.8);finial(c,0,-12,4,.65);metal(c,-7,0,14,1.5)}
 else {line(c,-6,-4,-6,1,p[5],1);line(c,6,-4,6,1,p[5],1);path(c,[-9,-4,-4,-10,5,-10,9,-4],p[8],p[5],.7);for(let i=-6;i<8;i+=5)path(c,[i,-4,i+2,-9.6,i+4,-9.6,i+2,-4],p[7]);for(let i=-8;i<8;i+=4)rr(c,i,-4,4,2.1,1.0,i%8?'#d68d6a':'#d9b791')}
 }else if(d===2){
 if(t%3){pipeStack(c,-3,-1,1);pipeStack(c,3,1,.72);path(c,[-6,-.4,-5,2,6,2,7,0],p[5]);for(let i=0;i<3;i++)rect(c,-5,-3-i*2.7,4.7,.8,'#dea57a')}
 else {wheel(c,0,-1,5.5);metal(c,-7,4.5,14,1.5);pipeStack(c,8,-.4,.48)}
 }else if(d===3){
 if(t%2){metal(c,-6,0,11,2);line(c,-4,-1,-4,-13,'#dbbd8c',1.8);line(c,-4,-12,8,-9,'#d0b680',1.5);line(c,-4,-5,7,-9,'#7c7664',.85);line(c,7,-9,7,-3,'#b4b1a2',.65);circ(c,7,-2.8,.85,'#d29d64')}
 else {line(c,0,1,0,-14,'#dcbb83',1.2);path(c,[.4,-13,8,-10,.4,-8],p[8]);line(c,0,-10,-6,1,'#596a67',.7);metal(c,-7,0,13,1.3)}
 }else if(d===4){
 if(t%2){path(c,[-5,1,-5,-8,0,-14,5,-8,5,1],p[5],'#584d5b',.7);clockFace(c,0,-6.8,4);finial(c,0,-13,4,.5)}
 else{path(c,[-8,1,-5,-6,0,-9,5,-6,8,1],p[6],p[5],.8);for(let k=-4;k<5;k+=4)line(c,k,-6,k*1.6,0,'#e4d3bc',.8);metal(c,-8,0,16,1.5)}
 }else{
 if(t%2){line(c,0,1,0,-13,'#d8c696',1.2);for(let j=0;j<3;j++){ell(c,0,-4-j*3.1,4-j*.6,1.2,p[6],p[5],.75)}circ(c,0,-14,2,'#bdf6cd');metal(c,-5,0,10,1.5)}
 else{path(c,[-7,1,-3,-8,1,-11,7,-1,6,2],p[7],p[5],.7);path(c,[-4,-3,-2,-6,0,-7.2,2,-3.3],p[8]);line(c,-6,1,6,1,'#d1c088',1.2)}
 }
 c.restore()
}
// A lower, non-interactive street runs behind the little towers. Its view is pitched
// away from the orthogonal puzzle grid; nothing below roof level resembles a socket.
// A second, near street is visible in the unused margins of tall or wide views.
// These edge-on waterfronts and rail viaducts never resemble a landing socket.
function streetVignette(c,x,y,k,d,flip=false){
 c.save();c.translate(x,y);c.scale(flip?-k:k,k);
 const sea=d===0||d===3, light=sea?'#d3d5ac':'#dfc79e',mid=['#b8a484','#b99481','#9e9a80','#a48f72','#b6a490','#a7b3a5'][d],dark=['#669790','#827f77','#758580','#6a8880','#819497','#829e9d'][d];
 const shadow='#647e7655',sh='#688780',warm='#e4bd8c';
 if(d===0){
 // Low quay, stone arch culverts, striped kiosk awning and tied fishing skiff.
 path(c,[-67,0,-12,-8,57,-4,45,5,-58,11],light,mid,.8);path(c,[-58,11,45,5,45,11,-58,19],mid);for(let q=0;q<7;q++){const xx=-51+q*14,yy=10-q*.67;rr(c,xx,yy,7,7,3.5,dark)}
 rr(c,-25,-22,27,17,1.4,'#ead2a1',mid,1);rect(c,-20,-19,8,11,'#6f9991');rect(c,-8,-19,6,9,'#71a09b');path(c,[-30,-21,-24,-29,1,-29,6,-21],'#ce9979',mid,.8);for(let j=0;j<4;j++)path(c,[-28+j*8,-21,-24+j*8,-29,-20+j*8,-29,-24+j*8,-21],'#f4d8aa');
 for(let j=0;j<3;j++){const xx=17+j*7;line(c,xx,-2,xx,-14-j%2*4,dark,1);path(c,[xx,-14,xx+5,-12,xx,-10],'#d99776')}
 path(c,[-30,23,9,20,5,25,-20,29],'#6c9390');line(c,-32,23,-3,19,'#ebd7aa',1.8);line(c,-10,21,-24,14,'#918a6c',1.25);
 }else if(d===1){
 // Market bridge: pierced arches, parapet and a domed news kiosk.
 path(c,[-71,3,-58,0,45,-6,69,-4,69,12,-71,18],mid);for(let j=0;j<7;j++){const xx=-60+j*18,yy=7-j*.8;rr(c,xx,yy,13,16,6.4,dark);line(c,xx-2,yy+1,xx-4,yy+11,light,1.3)}
 line(c,-70,2,69,-4,light,3);for(let j=0;j<13;j++){const xx=-62+j*10,yy=1-j*.43;line(c,xx,yy,xx,yy-5,dark,1)}line(c,-65,-4,64,-9,dark,1.3);
 rect(c,4,-21,23,14,'#c8af90');path(c,[0,-21,5,-24,9,-28,13,-34,17,-29,21,-25,30,-21],dark);finial(c,13,-32,5,.65);for(let j=0;j<3;j++)rr(c,7+j*7,-19,4,8,2,'#778581');
 }else if(d===2){
 // Copper rolling mill, three sawtooth skylights and brick courses.
 path(c,[-65,-6,40,-11,53,-7,51,14,-64,21],'#c39b77',mid,.8);
 for(let j=0;j<5;j++){const x=-63+j*22,y=-6-j*.95;path(c,[x,y,x+16,y-14,x+20,y-12,x+20,y-1],dark);path(c,[x+2,y-2,x+15,y-12,x+15,y-5], '#b1c2b1');}
 for(let j=0;j<8;j++){const xx=-58+j*13;rr(c,xx,1-j*.55,9,9,1, j%3?'#7f8e83':'#e9bf83');line(c,xx+4,2-j*.55,xx+4,10-j*.55,mid,.8)}
 for(let q=0;q<2;q++){const xx=26+q*10;path(c,[xx,-9,xx+1,-36+q*6,xx+5,-36+q*6,xx+7,-9],mid);for(let j=0;j<3;j++)rect(c,xx+1,-34+q*6+j*5,4.6,1.7,'#e1b696')}
 }else if(d===3){
 // Dazzle hull, squared containers, lattice crane and rigging.
 path(c,[-70,3,68,-3,53,13,-49,19],dark);path(c,[-62,7,54,1,50,5,-56,12],light);for(let j=0;j<7;j++){const xx=-45+j*13,yy=-2-j*.6;rr(c,xx,yy-(j%3===0?8:0),12,8,.7,j%2?'#b68e70':'#b7a982',mid,.6);for(let u=0;u<3;u++)line(c,xx+3+u*3,yy+1-(j%3===0?8:0),xx+3+u*3,yy+6-(j%3===0?8:0),'#e1c49b',.6)}
 liftingCrane(c,-28,-2,.45,true);sail(c,45,20,.31);
 }else if(d===4){
 // Terraced alpine village beneath freshly cut snow-covered roofs.
 for(let j=0;j<5;j++){const xx=-57+j*25,yy=j%2*8;path(c,[xx-10,yy-10,xx+11,yy-11,xx+11,yy+10,xx-10,yy+12],'#c0a184',dark,.6);path(c,[xx-15,yy-9,xx-4,yy-23,xx+13,yy-21,xx+17,yy-9,xx+3,yy-7], '#e9e9d8',dark,1);for(let q=0;q<2;q++)rect(c,xx-7+q*10,yy-4,5,7,'#8e9282');line(c,xx+1,yy-8,xx+1,yy+10,'#947e68',1.6);line(c,xx-9,yy+6,xx+11,yy+5,'#947e68',1.6)}
 }else{
 // A cantilever transit deck with a streamlined pearl-electric streetcar.
 for(let j=0;j<4;j++){const xx=-61+j*38;path(c,[xx,-4,xx+4,-4,xx+11,25,xx+6,25],dark);line(c,xx+4,7,xx+18,-5,dark,1.5)}
 path(c,[-74,0,73,-7,78,-4,-74,5],light,dark,1.4);rr(c,-40,-14,64,10,5,'#c6d6c6',dark,1.1);path(c,[-36,-9,-30,-12,13,-12,20,-8,-34,-7],'#799c9c');for(let j=0;j<5;j++)line(c,-23+j*9,-11,-24+j*9,-7,'#c9ddcd',1.2);
 for(let j=0;j<3;j++){const xx=33+j*10;line(c,xx,-6,xx,-26-j%2*4,dark,1.2);ell(c,xx,-24-j%2*4,5,1.5,light,dark,.7)}
 }
 c.restore()
}
function margins(c,w,h,s,centers,p,d){
 const x0=Math.min(...centers.map(q=>q.x))-s*.43,x1=Math.max(...centers.map(q=>q.x))+s*.43,y1=Math.max(...centers.map(q=>q.y))+s*.59;
 const gap=h-y1,edge=Math.max(0,Math.min(x0,w-x1));
 if(gap>38){const k=clamp(Math.min(w/200,gap/61),.65,2.9),y=y1+gap*.63;c.save();c.globalAlpha=.72;streetVignette(c,w*.27,y,k,d);if(w>270)streetVignette(c,w*.84,y+9*k,k*.63,d,true);c.restore();
 for(let i=0;i<4;i++){const xx=w*(.075+.27*i),yy=y+24*k+i%2*4;line(c,xx,yy,xx+k*23,yy-.8*k,'#fbebc950',1.4*k)} }
 if(edge>55){const k=clamp(edge/131,.62,2.1);c.save();c.globalAlpha=.64;streetVignette(c,edge*.48,h*.81,k,d);streetVignette(c,w-edge*.43,h*.73,k*.77,d,true);c.restore()}
}
function ambientCity(c,w,h,d,tm,quiet){
 const k=clamp(Math.min(w/485,h/325),.63,2.1),f=(tm*.000018)%1;
 if(d===4){const x=w*f,y=h*((1-f)*(1-f)*.33+2*(1-f)*f*.64+f*f*.21);line(c,x,y,x,y+6*k,'#708783',1.1*k);rr(c,x-4*k,y+6*k,9*k,7*k,2*k,'#c9886e','#6e8283',.7*k);rect(c,x-2.8*k,y+7.5*k,5.6*k,2.5*k,'#d7dcbd');if(!quiet)for(let i=0;i<12;i++){const xx=(w*(i*.618+f*.42))%w,yy=((i*.137+tm*.000055)%1)*h;circ(c,xx,yy,.8*k,'#fcfff1b0')}}
 else if(d===0||d===1||d===3){for(let i=0;i<3;i++){const xx=w*((f+(i*.047)+.07)%1),yy=h*(.19+.03*(i%2))+Math.sin(f*12+i)*2*k,flap=quiet?.2:Math.sin(tm*.002+i)*1.1*k;c.beginPath();c.moveTo(xx-3.8*k,yy+flap);c.quadraticCurveTo(xx-1*k,yy-2*k,xx,yy+.8*k);c.quadraticCurveTo(xx+1*k,yy-2*k,xx+3.8*k,yy+flap);c.strokeStyle='#6d9292b0';c.lineWidth=.85*k;c.stroke()}}
 else if(d===2){for(let i=0;i<4;i++){const ff=((quiet?.33:tm*.00011)+i*.24)%1;ell(c,w*.77+ff*24*k,h*.60-67*k-ff*27*k,(2+ff*5)*k,(1.6+ff*3)*k,'#e5d6b895')}}
 else{const x=w*((f+.13)%1),y=h*.29+Math.sin(f*5)*3*k;ell(c,x,y,8*k,2.15*k,'#73969b');ell(c,x+2*k,y-.8*k,3.2*k,1.2*k,'#c3d6c8');line(c,x-12*k,y+.23*k,x-20*k,y+.23*k,'#f8f0ce99',1.2*k)}
}
function cityFloor(c,w,h,ss,centers,p,d,seed){
 // Plinth shadows & light bottom paving define the miniature's "table". No
 // additional layout/grid markings that could be read as world connections.
 margins(c,w,h,ss,centers,p,d);
 for(const q of centers){const x=q.x+ss*.07,y=q.y+ss*.56;c.save();c.translate(x,y);c.scale(1,.27);
 const rad=ss*.55,g=c.createRadialGradient(0,0,0,0,0,rad);g.addColorStop(0,'#2c494351');g.addColorStop(.58,'#36534b29');g.addColorStop(1,'#36534b00');circ(c,0,0,rad,g);c.restore()}
}
function roofTrim(c,d,p,t,hw,hh){
 c.save();const L=-hw+3,R=hw-3,T=-hh+2,B=hh-2;
 if(d===0){
 // Hand-folded zinc mansard: sloping front skirt and individually notched fish-scale tiles.
 path(c,[L+2,B-7,R-2,B-7,R-3,B,L+2,B],grad(c,0,B-7,0,B,['#94ada6','#698984','#526f70']),'#4a6668',.8);
 for(let x=L+3;x<R-4;x+=4.4){line(c,x,B-.8,x+1.6,B-6.3,'#c3cdb44f',.82);line(c,x+.55,B-.8,x+2.1,B-6.3,'#456264',.58)}
 // Copper ridge cap, dormer collar and attached amber utility lamp.
 line(c,L+6,T+2.5,R-6,T+2.5,'#b99460',1);line(c,L+6,T+2.1,R-6,T+2.1,'#ecd3a0',.46);
 }else if(d===1){
 // Folded sheet roof with a row of little brass diamond inlays and a boardwalk edge.
 path(c,[L+2,B-7,R-2,B-7,R-3,B,L+1,B],'#827b65','#496c61',.5);
 for(let x=L+5;x<R-2;x+=7)path(c,[x,B-6,x+2.4,B-3.8,x,B-1.6,x-2.4,B-3.8],t%2?'#caa876':'#adc09a');
 for(let i=0;i<3;i++){let x=L+2.6+i*2.35;line(c,x,T+9,x,B-10,'#b9b08b',.59)}
 }else if(d===2){
 // Furnace louvers, hot underlying brick, folded steel flange and warning stripes.
 rr(c,L+5,B-6,17,4.7,1,'#404a4e','#9f8c74',.8);for(let i=0;i<6;i++)line(c,L+6+i*2.4,B-2.4,L+7.5+i*2.4,B-5.3,'#ffb25d',.94);
 line(c,L+3,T+3,R-5,T+3,'#a98773',1.45);
 for(let j=0;j<4;j++)path(c,[R-17+3.1*j,B-6,R-15+3.1*j,B-6,R-17+3.1*j,B-2,R-19+3.1*j,B-2],j%2?'#665b52':'#c3a475');
 }else if(d===3){
 // Teak edge, rusted cleats and tied line described in a single rope between two bollards.
 line(c,L+4,T+3.8,R-5,T+3.8,'#976e50',2.3);line(c,L+4,T+3.2,R-5,T+3.2,'#dab782',.95);
 for(let i of [L+3,R-5]){ell(c,i,B-10,2.4,1.2,'#475655');rect(c,i-1.3,B-13.2,2.6,3,'#9b7958');ell(c,i,B-13,1.9,1,'#d7ad75')}
 c.beginPath();c.moveTo(L+3,B-13);c.bezierCurveTo(L+12,B-5,R-21,B-7,R-5,B-13);c.strokeStyle='#d3bd8f';c.lineWidth=.8;c.stroke()
 }else if(d===4){
 // A narrow stained-glass lantern flanks the enamel landing deck.
 path(c,[L+3,T+6,L+9,T+8,L+9,B-9,L+3,B-5],grad(c,L,0,L+11,0,['#4b536c','#a1b7bf','#b6c4be']),'#777280',.8);
 for(let y=T+12;y<B-8;y+=8){path(c,[L+3.8,y,L+8.8,y-4,L+8.8,y+3.5],(y|0)%2?'#abbfcd':'#b9a2c2');line(c,L+3.2,y,L+8.7,y+3.5,'#80747f',.65)}
 line(c,L+3,T+3,R-5,T+3,'#e4c5a1',1.05);
 }else{
 // Galvanic bus bars and small porcelain insulators embedded into the roof.
 for(let e=0;e<2;e++){path(c,[L+5+e*1.9,T+12,L+5+e*1.9,B-9,L+12+e*2,B-4.9],null,e?'#a4ad7e':'#c9b17a',.9,false)}
 for(let j=0;j<3;j++){ell(c,L+5.9,T+15+5*j,1.6,1.05,'#b2d8be');circ(c,L+6.1,T+14.7+5*j,.45,'#f3edc6')}
 }
 // Side seam ribbons and the roof registration screws.
 line(c,R-.7,T+8,R-.7,B-10,'#344e4c',.75);line(c,R-1.8,T+8,R-1.8,B-10,'#f6dfb458',.55);c.restore();
}
function windowPane(c,x,y,w,h,arched,lit,p){
 const sh=arched?w*.47:1.05;rr(c,x-.9,y-.75,w+1.8,h+1.55,sh+.8,p[5]);rr(c,x,y,w,h,sh,lit?'#ffe9a8':'#536f73');
 if(!lit)path(c,[x+.65,y+h*.63,x+w*.69,y+.6,x+w-.7,y+.6,x+w-.7,y+h*.2,x+w*.35,y+h-.7,x+.7,y+h-.7],'#9fb5a7');
 line(c,x+w*.52,y+.45,x+w*.52,y+h,'#6e7466',.74);line(c,x+.35,y+h*.50,x+w-.35,y+h*.50,'#79735d',.7);
 line(c,x-1,y+h+1,x+w+1,y+h+1,'#e7d4a9',1.25)
}
function building(c,ax,ay,s,iso,d,p,seed,anchor,idx){
 const R=rng(seed),t=(seed>>>8)%31, hw=lerp(34.4,39.6,R()),hh=lerp(26,31,R()),cut=[2,5,8,2,7,10][d],H=19+R()*9;
 const L=-hw,Rt=hw,T=-hh,B=hh,dx=3.0,baseY=B+H;
 c.save();c.translate(ax,ay);c.scale(s/100,s/100*iso);c.lineJoin='round';
 let pts=[L+cut,T,Rt-cut,T,Rt,T+cut,Rt,B-cut,Rt-cut,B,L+cut,B,L,B-cut,L,T+cut];
 if(d===1)pts=[L,T+10,L+9,T+2,L+14,T+2,L+19,T-2,Rt-15,T-2,Rt-8,T+2,Rt,T+10,Rt,B-9,Rt-7,B,L+6,B,L,B-8];
 if(d===2)pts=[L,T+7,L+10,T-5,L+13,T+3,L+24,T-6,L+27,T+2,L+38,T-7,L+41,T+2,Rt-7,T+2,Rt,T+8,Rt,B-6,Rt-5,B,L+4,B,L,B-4];
 if(d===3)pts=[L+3,T+9,L+13,T+2,L+26,T-2,Rt-18,T-2,Rt-5,T+4,Rt+3,T+10,Rt+3,B-8,Rt-7,B-1,Rt-19,B+3,L+17,B+3,L+5,B-2,L,B-10];
 if(d===5)pts=[L+9,T+2,L+20,T-2,Rt-17,T-2,Rt-6,T+2,Rt+1,T+8,Rt+1,B-7,Rt-9,B+1,Rt-20,B+4,L+19,B+4,L+9,B+1,L-1,B-8,L-1,T+9];
 // Front and return walls. Local architecture is deliberately distinct in
 // silhouette/structure before color, with no printed text below the DOM floor.
 path(c,[L+2,B-5,Rt-cut,B-3,Rt-cut+dx,baseY,L+cut,baseY,L+dx,baseY-3],grad(c,0,B,0,baseY,[p[5],p[4],p[4]]),'#4c5854',1.05);
 path(c,[Rt-cut,B-1,Rt,T+cut,Rt+dx,T+cut+H-2,Rt+dx,baseY-cut,Rt-cut+dx,baseY],p[5],'#53635f',.7);
 const left=L+cut+1,right=Rt-cut-1,ww=right-left;
 if(d===0){
 // Mediterranean customs house: terracotta half-round pantiles, shutters,
 // blue barber-pole awning; three arches under the front cornice.
 const n=3;for(let i=0;i<n;i++){let x=left+(i+.5)*ww/n;windowPane(c,x-2.9,B+7,5.8,9,true,(i+t)%4===0,p);
 rect(c,x-5.8,B+9,2.4,6.6,'#408a89');rect(c,x+3.45,B+9,2.35,6.6,'#58908a');}
 for(let i=0;i<8;i++){const x=left+i*ww/8;path(c,[x,B+1,x+ww/8,B+1,x+ww/8+1.5,B+5,x-1,B+5],i%2?'#eea472':'#eed6a6');}
 }else if(d===1){
 // Arcaded sandstone market: individually vaulted arches, stone keystones,
 // projecting balcony with wrought iron railing.
 for(let i=0;i<4;i++){const x=left+(i+.5)*ww/4;rr(c,x-4.8,B+6,9.6,H-7,4.7,'#836c64');rr(c,x-3.7,B+7,7.4,H-7,3.7,'#697c78');path(c,[x-1.6,B+4,x+1.6,B+4,x+.8,B+7,x-.8,B+7],'#e8c99e');}
 line(c,left-1.5,B+4,right+2,B+4,'#e3bf90',1.8);
 }else if(d===2){
 // Historic foundry: full-length clerestory, diamond bracing and hot louvers.
 rect(c,left+1,B+5,ww-2,9,'#516665');for(let x=left+2;x<right-2;x+=4.5){rect(c,x,B+5.9,3.4,6.6,(x+t)%8<4?'#d9b786':'#97a79a')}
 for(let j=0;j<3;j++){let x=left+j*ww/3;line(c,x,B+2,x+ww/3-2,baseY-1,'#7d695b',1.8);line(c,x+ww/3-2,B+2,x,baseY-1,'#92705f',1.1)}
 }else if(d===3){
 // Riveted dry-dock pontoon: round scuttles, straked waterline & mooring
 // piles break the rectangular profile of the quay deck.
 for(let j=0;j<4;j++){let x=left+(j+.5)*ww/4;circ(c,x,B+10,3.7,'#bbad80','#745f4e',.9);circ(c,x,B+10,2.6,'#528384');circ(c,x-.7,B+9.4,.9,'#c7ddd2')}
 for(let x of [L+1,Rt-2]){rr(c,x-2,B-5,4.5,H+10,1.8,'#967a57','#615b4e',.55);line(c,x-2,B+3,x+2.6,B+3,'#e1be86',1.25)}
 line(c,left,baseY-2,right,baseY-2,'#568d89',2.3);
 }else if(d===4){
 // Alpine chalet: timber X frame and pale plaster; deep projecting snow eave.
 for(let i=0;i<3;i++){let x=left+(i+.5)*ww/3;windowPane(c,x-2.7,B+6,5.4,7,false,(i+t)%3===1,p)}
 for(let j=0;j<3;j++){let x=left+j*ww/3;line(c,x,B+1,x+ww/3,baseY-1,'#8a6758',1.6);line(c,x+ww/3,B+1,x,baseY-1,'#8a6758',1.6)}
 line(c,left,B+15,right,B+15,'#855f50',1.5);
 }else{
 // Stepped glass greenhouse with articulated fins, floating luminous ledges.
 for(let i=0;i<5;i++){let x=left+(i+.15)*ww/5;path(c,[x,B+4,x+ww*.15,B+4,x+ww*.15-2,baseY-3,x-2,baseY-3],'#9ac5b9','#628587',.6);line(c,x+1,B+6,x+ww*.13-1,B+6,'#e2efe0',.85)}
 for(let y=B+4;y<baseY;y+=6.5){rr(c,left-2,y,ww+5,1.55,.65,'#d7e3cf','#7e9791',.45)}
 }
 // Material-specific deck cut; the socket remains at the exact board coordinate.
 c.save();c.translate(1,2.6);path(c,pts,'#6b6150','#55655f',1.1);c.restore();
 path(c,pts,grad(c,L,T,Rt,B,[p[6],p[7]]),'#4b6563',1.5);c.save();c.clip();
 if(d===0){for(let j=0;j<7;j++){const y=T+3+j*8;line(c,L,y+3,Rt,y+3,'#aa664b',.85);
 for(let x=L-4+(j%2)*4;x<Rt;x+=8){c.beginPath();c.arc(x+4,y,4.15,PI*.11,PI*.89);c.lineWidth=1.5;c.strokeStyle='#e7aa81';c.stroke()}}}
 else if(d===1){for(let x=L-5;x<Rt;x+=7)for(let y=T-7;y<B;y+=10){path(c,[x,y+5,x+3.3,y,x+7,y+5,x+3.4,y+10],null,'#617f803d',.65)}}
 else if(d===2){for(let x=L+3;x<Rt;x+=6){line(c,x,T,x,B,'#435f654c',1.5);line(c,x+1.2,T,x+1.2,B,'#deebce61',.8)}}
 else if(d===3){for(let y=T+1;y<B;y+=6){line(c,L,y,Rt,y,'#59756d77',1.2);line(c,L,y+.8,Rt,y+.8,'#e6e2b477',.73);for(let z=0;z<3;z++){let xx=L+R()*ww;line(c,xx,y+3,xx+4+R()*5,y+3.1,'#82785842',.58)}}}
 else if(d===4){for(let i=0;i<8;i++){let x=L+R()*ww,y=T+R()*(B-T);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+4,y-2,x+11,y-1);c.strokeStyle='#9fbac090';c.lineWidth=1;c.stroke()}path(c,[L-2,B-10,L+9,B-12,L+19,B-9,Rt-8,B-10,Rt+1,B-13,Rt+2,B+4,L-3,B+4],'#f6f5e1')}
 else {for(let j=0;j<8;j++){const x=L+j*11;line(c,x,T,x-13,B,'#4e87824c',.85)}for(let y=T+7;y<B;y+=9)line(c,L,y,Rt,y,'#dcf2d89e',.75)}
 for(let i=0;i<20;i++){let x=L+R()*ww,y=T+R()*(B-T);line(c,x,y,x+R()*2+.7,y,'#fff6df39',.65)}c.restore();
 // Landing apron and bevel are uncluttered; a strong dark shadow under luminous targets.
 roofTrim(c,d,p,t,hw,hh);
 if(d===4){line(c,L+cut,T+1,Rt-cut,T+1,'#fff8e4',3.3);for(let i=0;i<4;i++){let x=left+(i+.3)*ww/4;path(c,[x,B-.8,x+2.8,B-.9,x+.8,B+5+i%2], '#e8f4e8')}}
 for(let x of [L+cut+1,Rt-cut-1]){bolt(c,x,T+3.5,1.15);bolt(c,x,B-3.3,1)}
 // Full-size architectural identity at far corners, away from the ticket center.
 if(d===1){const side=t%2?1:-1;for(let j=0;j<2;j++){const xx=side*(15+10*j),yy=T+9+(j%2)*2;path(c,[xx-5,yy,xx-5,yy-4,xx,yy-10,xx+5,yy-4,xx+5,yy], '#ac8a7a','#5d7271',.8);path(c,[xx-7,yy-4,xx,yy-12,xx+7,yy-4,xx+4,yy-4,xx,yy-9,xx-4,yy-4],'#d1c7ac','#6c8684',.55);rr(c,xx-1.6,yy-5,3.2,5,1.4,'#465b60')}}
 if(d===2){for(let j=0;j<3;j++){const xx=L+11*j,yy=T+2;path(c,[xx,yy+7,xx+10,yy-5,xx+11,yy+1,xx+2,yy+10],'#749198','#506c70',.65);line(c,xx+1,yy+6,xx+9,yy-3,'#d6ded1',1.15)}const xx=t%2?Rt-4:L+4;thick(c,[xx,T+15,xx,0,xx+3,B-12,xx+2,B+5],'#987557',2.45);for(let yy=T+17;yy<B;yy+=10)line(c,xx-2,yy,xx+2,yy,'#ecc291',1.2)}
 if(d===3){const xx=t%2?Rt-15:L+14;rr(c,xx-7,T+4,14,9,3,'#ac9474','#61736a',1.05);for(let j=0;j<4;j++)line(c,xx-4+j*2.7,T+6,xx-4+j*2.7,T+11,'#6e7464',.98);line(c,L+6,B-2,Rt-8,B-2,'#eee0aa',2.2);for(let z=0;z<3;z++)path(c,[L+2,T+11+z*6,L+5,T+9+z*6,L+6,T+11+z*6,L+3,T+13+z*6],'#f2cd88')}
 if(d===5){for(let j=0;j<2;j++){const xx=t%2?L+8:Rt-15,yy=T+7+j*10;path(c,[xx,yy,xx+7,yy-3,xx+8,yy+3,xx+1,yy+7], '#547d86','#c4ded4',.8);line(c,xx+2,yy+2,xx+6,yy,'#b4d7d1',.8)}line(c,L+18,B+1,Rt-19,B+1,'#e4f8d9',2.6);}
 machine(c,d,t%2?L+10:Rt-10,T+6,t,p);
 c.restore()
}
function socket(c,x,y,s,iso,active,hint,hover,tm,locked,occupied){
 c.save();c.translate(x,y);c.scale(s/100,s/100*iso);
 ell(c,1.3,2.5,11.0,10,'#29404580');
 circ(c,0,0,10.5,'#48575a','#3e4b4f',.8);circ(c,0,-.45,9.3,'#bea47a');circ(c,0,-.50,7.85,grad(c,-4,-6,5,8,['#424d4c','#79817a']));
 circ(c,0,-.55,5.6,locked?'#4b5155':'#303d3e','#d1b68c',.7);circ(c,0,-.55,2.65,locked?'#7c7474':'#7b8580');
 if(active){
 const col=hint?'#ffeaa0':'#a2ffe1', pulse=(1+Math.sin(tm*.0034))*.5,rad=hover||hint?16.8:14.7;
 circ(c,0,0,rad+1.4,'#17493b94');circ(c,0,0,rad,null,col,1.9);circ(c,0,0,rad-3.1,'#5ee8c739',col,.7);
 for(let i=0;i<4;i++){const a=i*PI/2;c.save();c.rotate(a);path(c,[0,-rad-3.2,2.45,-rad-6.1,-2.45,-rad-6.1],col);c.restore()}
 if(!occupied){circ(c,0,0,3.2,col);circ(c,0,0,1.45,'#f4fff1')}
 if(!hint){c.globalAlpha=.46*(1-pulse);circ(c,0,0,rad+2+pulse*5,null,col,1.1);c.globalAlpha=1}
 }
 c.restore()
}
// Reserve two separated rows of every roof's square interaction cell. At normal
// mobile spacing the plates are >=22 CSS px wide; on the rarer compound roofs
// they share the lower band without approaching the neighbouring grid point.
// This layout is also the source of truth for marker hit testing.
export function roofSignLayout(x,y,s,destinationCount,ruleCount){
 const edge=s*.455, gap=Math.min(3,s*.045), available=2*edge;
 const markerH=Math.min(s*.34,clamp(s*.25,21,34));
 const markerW=Math.min(available,markerH*(.4+.84*destinationCount));
 const destination=destinationCount>0?{x:x+edge-markerW/2,y:y-edge+markerH/2,w:markerW,h:markerH}:null;
 const w=ruleCount?Math.min(clamp(s*.335,24,36),(available-gap*(ruleCount-1))/ruleCount):0;
 const h=Math.min(s*.34,w*.88), start=x-(ruleCount*(w+gap)-gap)/2+w/2;
 const rules=Array.from({length:ruleCount},(_,i)=>({x:start+i*(w+gap),y:y+edge-h/2,w,h}));
 return {destination,rules};
}
function contains(box,x,y){return Math.abs(x-box.x)<=box.w*.5&&Math.abs(y-box.y)<=box.h*.5}
function overlap(a,b,padding=1){return Math.max(0,(a.w+b.w)*.5+padding-Math.abs(a.x-b.x))*Math.max(0,(a.h+b.h)*.5+padding-Math.abs(a.y-b.y))}
// Dark enamel, ivory rim and a die-cut matching emblem. Aboard flags get a
// double frame and a little pointer within their own box, not over another roof.
function marker(c,box,syms,done,aboard){
 if(!syms.length)return;
 const {x,y,w,h}=box,u=h/20,n=syms.length;
 c.save();c.translate(x,y);c.lineJoin='round';
 const rim=aboard?'#fff5b0':'#eed6b0',fill=done?'#476969':'#203943',k=Math.max(1.3,1.35*u);
 path(c,[-w/2,-h/2+k,w/2-k*1.6,-h/2,w/2,-h/2+k*1.6,w/2,h/2-k*1.6,w/2-k*1.6,h/2,-w/2,h/2],fill,'#263b42',3*k);
 path(c,[-w/2+k*.5,-h/2+k*.5,w/2-k*1.6,-h/2+k*.5,w/2-k*.5,-h/2+k*1.6,w/2-k*.5,h/2-k*1.6,w/2-k*1.6,h/2-k*.5,-w/2+k*.5,h/2-k*.5],null,rim,1.25*k);
 let radius=Math.min(.33*h,(w-5)/(2*n));
 for(let i=0;i<n;i++)ticketMark(c,(i-(n-1)/2)*(w-4)/n,0,radius,syms[i],done?'#c3d6c6':ticket[syms[i]%6]);
 if(aboard){const dx=w*.5-k*3;path(c,[dx-k*1.9,-h*.5+k,dx+k*1.9,-h*.5+k,dx,-h*.5+k*3.4],'#ffec9c');}
 if(done){let dx=w*.5-k*2.7,dy=h*.5-k*2.7;path(c,[dx-k,dy,dx-k*.3,dy+k*.72,dx+k*1.1,dy-k*.75],null,'#f3ffe5',k,false)}
 c.restore();
}
// The metal plates keep the same icon vocabulary, now with full silhouettes,
// heavy rounded strokes and a second signal independent of color (open shackle,
// closed shackle, filled gate teeth, directional arrow and split phase clock).
function ruleBadge(c,box,a,state,blocked){
 const typ=a.gate!=null?'gate':a.oneWay?'one':a.phase!=null?'phase':a.toggle?'toggle':a.unless?'unless':a.switch?'switch':a.needs?'needs':null;
 if(!typ)return; const {x,y,w,h}=box;
 c.save();c.translate(x,y);c.scale(w/24,h/21.12);c.lineJoin='round';c.lineCap='round';
 const ink=blocked?'#ffc6ad':'#f1ffdf',inset='#263b43';
 rr(c,-12,-10.56,24,21.12,3.8,'#293f48','#263941',1.8);rr(c,-11,-9.6,22,19.2,3.1,null,blocked?'#f0ab88':'#d7eac3',1.25);
 if(typ==='one'){
 c.rotate(({E:0,S:1,W:2,N:3})[a.oneWay]*PI/2);path(c,[-7.5,-2.7,0,-2.7,0,-6.9,8.2,0,0,6.9,0,2.7,-7.5,2.7],ink);
 }else if(typ==='phase'){
 circ(c,0,0,7.15,null,ink,1.7);c.beginPath();c.moveTo(0,0);c.arc(0,0,5.25,a.phase===0?-PI/2:PI/2,a.phase===0?PI/2:PI*1.5);c.closePath();c.fillStyle=ink;c.fill();line(c,0,-5,0,5,ink,1.25);
 }else if(typ==='switch'||typ==='toggle'){
 let active=state.switches.includes(a.switch||a.toggle);line(c,-7,5.1,7,5.1,ink,2.5);line(c,-1.3,3.9,active?5.2:-5.2,-4.7,ink,2.5);circ(c,active?5.2:-5.2,-4.7,2.1,ink);
 if(typ==='toggle'){circ(c,-7,-5.7,1.7,active?'#738783':'#ffc080');circ(c,7,-5.7,1.7,active?'#aff7db':'#738783')}
 else{const k=a.switch==='B'?2:1;for(let i=0;i<k;i++)line(c,4.4+i*2.3,-4.7,4.4+i*2.3,-1.1,ink,1.65)}
 }else{
 // Enlarge the lock body and use the gap in the shackle to signal open/closed.
 const open=!blocked;c.beginPath();c.arc(open?2.75:0,-2.5,4.7,PI,TAU);c.strokeStyle=ink;c.lineWidth=2.1;c.stroke();
 if(!open)line(c,-4.7,-2.5,-4.7,.1,ink,2.1);else line(c,7.45,-2.5,7.45,-.95,ink,2.1);
 rr(c,-7,-1.65,14,9,1.45,ink);
 if(typ==='gate'){
 const n=clamp(a.gate||1,1,6),sp=Math.min(3.5,12/n);for(let i=0;i<n;i++)circ(c,(i-(n-1)/2)*sp,2.85,Math.min(1.3,sp*.36),inset);
 }else{const id=a.needs||a.unless;
 if(id==='T'){line(c,-3,2.7,3,2.7,inset,2);if(typ!=='unless')line(c,0,.4,0,5,inset,2)}
 else for(let j=0;j<(id==='B'?2:1);j++)line(c,(id==='B'?-1.8:0)+j*3.6,.6,(id==='B'?-1.8:0)+j*3.6,5,inset,2.05)}
 }
 c.restore();
}
// Separate the courier's identity stamp from its body. The stable pose prefers
// overhead; other nearby positions keep a ticket clear of mechanical plates.
// A short tether preserves the association if a busy roof needs a side stamp.
function courierStamp(c,q,s,size,busy,W,H){
 const edge=clamp(size*18,16,30),head={x:q.x,y:q.y-size*19};
 const cand=[[q.x,q.y-size*27],[q.x-edge*.68,q.y-size*22],[q.x+edge*.68,q.y-size*22],[q.x-edge*.8,q.y-size*10.4],[q.x+edge*.8,q.y-size*10.4],[q.x,q.y+edge*.87]];
 for(const r of [edge*.96,edge*1.35])for(let i=0;i<8;i++){const a=i*TAU/8-PI/2;cand.push([head.x+Math.cos(a)*r,head.y+Math.sin(a)*r])}
 let best=null,score=Infinity;
 for(const [x,y] of cand){const box={x,y,w:edge,h:edge*.88};if(x-edge*.5<1||x+edge*.5>W-1||y-box.h*.5<1||y+box.h*.5>H-1)continue;
 const cl=busy.reduce((a,b)=>a+overlap(box,b,1.1),0)+Math.hypot(x-head.x,y-head.y)*.035;
 if(cl<score){score=cl;best=box}}
 if(!best)best={x:clamp(head.x,edge/2,W-edge/2),y:clamp(head.y-edge,edge/2,H-edge/2),w:edge,h:edge*.88};
 if(Math.hypot(best.x-head.x,best.y-head.y)>size*11){line(c,head.x,head.y,best.x,best.y,'#294247',2);line(c,head.x,head.y,best.x,best.y,'#ffe5ae',.75)}
 rr(c,best.x-best.w*.5,best.y-best.h*.5,best.w,best.h,Math.max(2,edge*.18),'#20343d','#fff0c7',1.2);
 ticketMark(c,best.x,best.y,edge*.325,q.sym,ticket[q.sym%6]);busy.push(best);
}
function courier(c,x,y,size,symbol,tm,walk,variant,dir=1){
 c.save();c.translate(x,y);c.scale(size,size);c.lineJoin='round';c.lineCap='round';
 const col=ticket[symbol%6],phase=tm*.012+symbol*2.7,bob=walk?Math.sin(phase*2)*.7:Math.sin(tm*.0024+symbol)*.28;
 ell(c,1,1.1,5.9,1.9,'#17383c68');c.scale(dir,1);c.translate(0,bob);
 // An inked tiny letter carrier: brass-button coat, satchel, boots, dyed mail scarf.
 const foot=walk?Math.sin(phase)*2.1:0;line(c,-2,-4,-2.5-foot,.3,'#253943',2.45);line(c,1.5,-4,1.8+foot,.3,'#263941',2.4);
 rr(c,-4-foot,-.5,3.8,1.95,.75,'#34414a');rr(c,.6+foot,-.5,3.7,1.95,.75,'#34414a');
 const suit=['#28515d','#424b66','#3d5c53','#595069','#597953','#995f5e','#3f628d','#7c652c'][variant%8]||'#28515d';
 path(c,[-3.4,-12,1.8,-12,3.2,-9.6,4.2,-4.7,2.1,-3.15,-3.9,-3.65,-4.2,-7.2],suit,'#1c323b',.85);
 path(c,[-2.8,-10.8,-.4,-10.5,-1.7,-3.9,-4,-4.15],'#518087');line(c,1.2,-9.2,2.15,-4.1,'#83a09a',.6);
 line(c,-2,-10.7,2.8,-6.8,'#d7ad73',.9);rr(c,1.7,-7.9,4.1,4.7,.85,'#986647','#513e36',.65);line(c,2.1,-6.5,5.2,-6.5,'#deaa71',.65);
 let flutter=Math.sin(tm*.005+symbol)*1.5;
 c.beginPath();c.moveTo(-2.2,-11.8);c.quadraticCurveTo(-5.4,-10.8,-7.4,-12+flutter);c.quadraticCurveTo(-9.8,-13.6+flutter,-12,-12.1+flutter);
 c.lineTo(-10.8,-9.9+flutter);c.quadraticCurveTo(-8.1,-11.5+flutter,-6.2,-9.8);c.quadraticCurveTo(-4.4,-8.6,-2,-10.1);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#35404c';c.lineWidth=.54;c.stroke();
 ell(c,0,-13.6,3.25,3.6,'#edc3a0','#3d4146',.55);ell(c,2.9,-13.5,.9,.72,'#e1ac88');circ(c,1.75,-14.1,.39,'#302e31');
 rr(c,-3.7,-11.8,6.6,2.2,1.05,col,'#514853',.42);
 if(variant>=4){ // unlocked silhouettes: gardener's boater, cycling helmet, aviator visor, civic crown
  if(variant===4){ell(c,0,-15.8,5.9,1.15,'#c9a264','#79593f',.55);rr(c,-3.1,-19,6.4,3.8,1.3,'#e0c58f','#8e7048',.5);rect(c,-3,-16.9,6.2,.9,'#699476')}
  else if(variant===5){ell(c,-.2,-16.2,3.7,3.1,'#c77973','#704b4a',.6);line(c,-2.5,-17.4,-1.9,-18.3,'#efd2b4',.65);line(c,0,-18.5,.9,-18,'#efd2b4',.65)}
  else if(variant===6){ell(c,0,-16,3.75,2.75,'#667b8f','#374956',.6);rr(c,-3.8,-16.2,8.3,2.1,1,'#b8e3df','#505a5e',.6);line(c,.5,-15.9,2.1,-15.9,'#fff0c8',.4)}
  else {path(c,[-3.9,-16,-4.2,-19.8,-1.8,-18.2,-.2,-21.2,1.5,-18.4,3.9,-19.9,3.2,-15.9],'#efc85f','#826940',.65);circ(c,0,-17.6,.65,'#d87763')}
 }else if(variant%4===2){ell(c,-.2,-16.3,3.55,2.25,'#b67e68');rr(c,-3.7,-16,7.3,1.15,.55,'#e0c3a3');circ(c,-1,-18.7,1.1,'#d7be95')}
 else{ell(c,-.5,-16.4,3.8,1.9,variant%4===3?'#293949':'#637579','#374b51',.65);path(c,[-3.8,-16.2,3.3,-16.1,5.1,-15.5,4.8,-15.1,-3.7,-15.3],variant%4===3?'#e4be66':'#4c575c');if(variant%4===1){circ(c,-.4,-15.9,1.23,'#c7ab73');circ(c,2,-15.9,1.05,'#b6d2c8')}else{circ(c,1.8,-16.7,.6,'#edc081')}}
 c.restore()
}
function drawBridge(c,p0,p1,s,theme,progress,moving){
 const dx=p1.x-p0.x,dy=p1.y-p0.y,len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx),unit=s/100,L=len/unit;
 const gold=paint[theme%8]||paint[0], k=clamp(s*.12,5,21);
 c.save();c.lineCap='round';
 line(c,p0.x+3,p0.y+k*.75,p1.x+3,p1.y+k*.75,'#13282b57',s*.196);
 line(c,p0.x+2,p0.y+k*.40,p1.x+2,p1.y+k*.40,'#18262999',s*.184);
 c.translate(p0.x,p0.y);c.rotate(ang);c.scale(unit,unit);c.lineJoin='round';
 // Underslung split spine, a deck of slats, gussets, railing and two rotating bearing plates.
 rr(c,-6,-7.75,L+12,17.2,4.6,'#34453d','#283a38',1.45);
 rr(c,-3,-5.7,L+6,10.8,2.3,grad(c,0,-6,0,6,['#f7d58a','#efb958','#ae7444']),'#806438',.8);
 for(let i=8;i<L-5;i+=4){line(c,i,-5.2,i+.34,5.1,'#8e653e',.72);line(c,i+.85,-4.7,i+1.1,4.35,'#fcebb266',.66)}
 for(let side of [-1,1]){const yy=side*7.0;
 rr(c,-2,yy-1.6,L+4,3.2,1.5,gold,'#715c37',.74);line(c,1,yy-1.05,L-1,yy-1.05,'#ffecb6',.65);
 for(let i=9;i<L-6;i+=12){path(c,[i-2,yy-side*.8,i+2.6,yy-side*.8,i+4,yy-side*3.1],gold,'#8c733f',.42);bolt(c,i,yy,.65)}
 }
 // Central turntable and saffron counterweights are enamel, not flat yellow rods.
 for(const x of [L*.26,L*.74])rr(c,x-4.1,-7.6,8.2,15.2,1.3,gold,'#967438',.7);
 rr(c,L*.5-8,-4.1,16,8.2,1.4,'#596359','#f7d787',.75);
 for(let i=-4;i<=4;i+=2){line(c,L*.5+i,-2.5,L*.5+i,2.5,'#b2ac7a',.65)}
 // Chassis (not just paint): Pontoon cable stays, cross-braced lattice,
 // modular runners, leaf springs, curved bow spars, segmented pods, royal crest.
 if(theme===1||theme===4){for(const sign of [-1,1]){c.beginPath();c.moveTo(7,sign*6.8);c.quadraticCurveTo(L*.5,sign*(theme===4?17:12),L-7,sign*6.8);c.strokeStyle=gold;c.lineWidth=2.2;c.stroke();for(const f of [.27,.5,.73])line(c,L*f,sign*7,L*f,sign*(theme===4?10.6:8.7),'#80704f',.9)}}
 if(theme===2||theme===6){for(const sign of [-1,1])for(let f=.12;f<.83;f+=.17){path(c,[L*f,sign*6,L*(f+.075),sign*10,L*(f+.16),sign*6],theme===6?gold:null,gold,1.65)}}
 if(theme===3||theme===5){for(let i=0;i<4;i++){const x=L*(.19+.205*i);rr(c,x-3.5,-9.6,7,3,1.5,gold,'#6a6856',.65);rr(c,x-3.5,6.6,7,3,1.5,gold,'#6a6856',.65)}}
 if(theme===7){for(const sign of [-1,1])path(c,[L*.32,sign*7,L*.38,sign*11,L*.44,sign*8,L*.5,sign*13,L*.56,sign*8,L*.62,sign*11,L*.68,sign*7],gold,'#9b783d',.8)}
 for(const e of [0,L]){
 circ(c,e,1.15,9.25,'#374439','#313d39',.7);circ(c,e,0,8.95,gold,'#8d743f',.85);circ(c,e,0,5.78,'#5e675c','#ffe1a3',.75);
 for(let i=0;i<6;i++){let a=TAU*i/6;bolt(c,e+Math.cos(a)*7.25,Math.sin(a)*7.25,.78)}
 circ(c,e,0,3.65,grad(c,e-2,-3,e+3,3,['#ffedc4','#d4aa60','#9c7d4a']));line(c,e-1.75,.9,e+1.55,-.85,'#826a43',.8)
 }
 c.restore()
}
function projectedArc(c,state,m,xy,s,iso,tm,strong,reduced){
 if(!m||!state.ends[m.end])return;const start=state.ends[m.end],t=m.target,pv=m.pivot;
 const a0=Math.atan2(start[1]-pv[1],start[0]-pv[0]),at=Math.atan2(t[1]-pv[1],t[0]-pv[0]),travel=Math.atan2(Math.sin(at-a0),Math.cos(at-a0));
 if(Math.abs(travel)<.1)return;
 c.save();c.beginPath();for(let i=0;i<=24;i++){let f=.13+.73*i/24,a=a0+travel*f,pt=xy(pv[0]+Math.cos(a),pv[1]+Math.sin(a));if(i)c.lineTo(pt.x,pt.y);else c.moveTo(pt.x,pt.y)}c.lineCap='round';
 c.setLineDash(strong?[s*.034,s*.042]:[s*.017,s*.056]);c.lineDashOffset=reduced?0:-tm*.008;c.strokeStyle=strong?'#5c542d':'#315c58ae';c.lineWidth=clamp(s*(strong?.035:.024),2.2,6);c.stroke();c.strokeStyle=strong?'#fff0ae':'#bcf5dcdf';c.lineWidth=clamp(s*(strong?.021:.012),1.1,3.6);c.stroke();
 if(strong){const a=a0+travel*.70,tip=xy(pv[0]+Math.cos(a),pv[1]+Math.sin(a));c.translate(tip.x,tip.y);c.rotate(Math.atan2(Math.cos(a)*iso*Math.sign(travel),-Math.sin(a)*Math.sign(travel)));path(c,[4,0,-3,-3,-2,0,-3,3],'#fff4bd')}
 c.restore()
}
function scaleToCanvas(canvas,cssW,cssH,dpr){
 const pw=Math.max(1,Math.round(cssW*dpr)),ph=Math.max(1,Math.round(cssH*dpr));
 if(canvas.width!==pw)canvas.width=pw;if(canvas.height!==ph)canvas.height=ph;
}
// All orbit geometry is square. Depth is expressed by extruded walls, never
// by stretching movement. Hit zones are nearest-target partitions in CSS px.
export function boardGeometry(level,W,H){
 const xs=level.anchors.map(a=>a.x),ys=level.anchors.map(a=>a.y),lo=Math.min(...xs),hi=Math.max(...xs),bot=Math.min(...ys),top=Math.max(...ys);
 const px=Math.min(13,W*.025),py=Math.min(9,H*.028);
 const s=Math.max(2,Math.min((W-2*px)/(hi-lo+1.00),(H-2*py)/(top-bot+1.28),255));
 const cx=W*.5-(hi+lo)*s*.5,cy=H*.5-(bot+top)*s*.5-s*.069;
 return {s,iso:1,xy:(x,y)=>({x:cx+x*s,y:cy+y*s})};
}
export function createRenderer(canvas){
 const c=canvas.getContext('2d',{alpha:false}); let W=1,H=1,dpr=1,lastSignBoxes=[],cached=null,cacheLevel=null,layout=null,lastMoves=[],cacheKey='',lastWon=false,victoryStart=-1,previousState=null,deliveryStart=-1,runtime=0,deliveryPoints=[],lastMoveKey='';
 function resize(){const b=canvas.getBoundingClientRect();const w=b.width||canvas.clientWidth,h=b.height||canvas.clientHeight;if(!w||!h)return;
 const dd=Math.min(2,globalThis.devicePixelRatio||1,Math.sqrt(2350000/(w*h)));
 if(W!==w||H!==h||dpr!==dd){W=w;H=h;dpr=dd;scaleToCanvas(canvas,W,H,dpr);cacheLevel=null}}
 function setup(level){
 const d=level.district|0, anchors=level.anchors, xs=anchors.map(a=>a.x),ys=anchors.map(a=>a.y);
 const {s,iso,xy}=boardGeometry(level,W,H);
 const seed=hash(level.id+':'+d), p=dyes[d]||dyes[0];
 layout={s,iso,xy,d,seed,p,anchors,centers:anchors.map((a,i)=>({...xy(a.x,a.y),a,i}))};
 const b=document.createElement('canvas');b.width=canvas.width;b.height=canvas.height;const g=b.getContext('2d',{alpha:false});g.setTransform(dpr,0,0,dpr,0,0);
 backdrop(g,W,H,d,p,s,seed);cityFloor(g,W,H,s,layout.centers,p,d,seed);
 // Edge scaffolds hang under the outer roof blocks; their shadows leave enough open street between anchors.
 const order=layout.centers.slice().sort((a,b)=>a.a.y-b.a.y||a.a.x-b.a.x);
 for(const {x,y,a,i} of order)building(g,x,y,s,iso,d,p,hash(d+'/'+a.x+'/'+a.y) ^ seed,a,i);
 cached=b;cacheLevel=level;cacheKey=level.id;
 }
 function draw(state,opts={}){
 if(!state||!state.level){lastMoves=[];return} if(W===1||H===1)resize();
 const level=state.level;if(cacheLevel!==level||cacheKey!==level.id){const newLevel=cacheKey!==level.id||previousState?.level!==level;setup(level);if(newLevel){previousState=null;lastWon=false;victoryStart=-1;deliveryStart=-1;lastMoveKey=''}}
 const {s,iso,xy,d,seed,p,centers}=layout;const t=Number.isFinite(opts.time)?opts.time:performance.now(),tm=opts.reducedMotion?0:t;runtime=t;
 const anim=opts.anim, raw=anim?clamp(anim.progress,0,1):1, pp=raw*raw*(3-2*raw);
 let drawR=opts.reducedMotion||!anim?state.riders:anim.from.riders;
 const visualState=anim&&raw<.85?anim.from:state;
 const legal=opts.legalMoves||[];lastMoves=anim&&raw<.99?[]:legal;
 let pts=state.ends.map(e=>xy(...e)); 
 if(anim&&raw<1&&!opts.reducedMotion){
 const m=anim.move, q=m.pivot,src=anim.from.ends[m.end],dest=m.target;
 let a=Math.atan2(src[1]-q[1],src[0]-q[0]),b=Math.atan2(dest[1]-q[1],dest[0]-q[0]),rot=Math.atan2(Math.sin(b-a),Math.cos(b-a));
 let progress=pp;if(raw>.87)progress+=.014*Math.sin((raw-.87)/.13*PI);
 const angle=a+rot*progress;pts[m.end]=xy(q[0]+Math.cos(angle),q[1]+Math.sin(angle));pts[1-m.end]=xy(...q);
 if(raw>.998)drawR=state.riders;
 }
 const currentMove=level.id+'#'+state.moves+'#'+state.delivered;
 if(previousState&&state.moves<previousState.moves){deliveryStart=-1;victoryStart=-1;lastMoveKey=''}
 if(previousState&&state.delivered>previousState.delivered){deliveryPoints=state.riders.filter(r=>r.status==='done'&&previousState.riders.find(o=>o.id===r.id)?.status!=='done').map(r=>({to:r.to,symbol:r.symbol}));deliveryStart=t+(anim&&!opts.reducedMotion?Math.max(0,1-raw)*245:0);lastMoveKey=currentMove}
 if(state.won&&!lastWon)victoryStart=t+(anim&&!opts.reducedMotion?Math.max(0,1-raw)*250:0);lastWon=state.won;previousState=state;
 c.setTransform(1,0,0,1,0,0);c.drawImage(cached,0,0);c.setTransform(dpr,0,0,dpr,0,0);
 if(!opts.reducedMotion){
 // Intermittent warm windows in streets, behind rather than over game markers.
 for(let i=0;i<6;i++){const xx=W*((.037+i*.213)%1), yy=H*(.42+.5*((i*.726)%1));let alpha=(1+Math.sin(tm*.00055+i*1.6))*.12;c.globalAlpha=alpha;rect(c,xx,yy,2.2,2.9,'#ffdc93')} c.globalAlpha=1;
 }
 ambientCity(c,W,H,d,tm,!!opts.reducedMotion);
 const restoration=clamp(Number(opts.restoration)||0,0,1);if(restoration>0){for(let j=0;j<centers.length;j++){if((j+.15)/centers.length>restoration)break;const q=centers[j],z=hash(q.a.x+','+q.a.y),yy=q.y+s*(.392+(z%3)*.008);rr(c,q.x-s*.055,yy,Math.max(1.7,s*.027),Math.max(2.6,s*.036),.6,'#ffe1a0');rr(c,q.x+s*.065,yy,Math.max(1.7,s*.027),Math.max(2.6,s*.036),.6,'#ffe1a0')}}
 lastSignBoxes=[];const signals=[];const visibleLegal=anim&&raw<.95?[]:legal;
 const hover=opts.hover,hint=opts.hint;
 for(const m of visibleLegal){const marked=same(hint?.target,m.target)||same(hover?.target,m.target);projectedArc(c,visualState,m,xy,s,iso,tm,marked,opts.reducedMotion);if(marked){const pv=xy(...m.pivot),to=xy(...m.target);c.save();c.strokeStyle='#664b27';c.lineWidth=3.0;c.setLineDash([4,4]);line(c,pv.x,pv.y,to.x,to.y,'#6d572b9c',2);c.restore();circ(c,pv.x,pv.y,Math.max(7,s*.114),null,'#fff2b7',2)}}
 for(const {x,y,a,i} of centers){
 const pos=[a.x,a.y], blocked=(a.gate!=null&&visualState.delivered<a.gate)||(a.phase!=null&&visualState.moves%2!==a.phase)||(a.needs&&!visualState.switches.includes(a.needs))||(a.unless&&visualState.switches.includes(a.unless));
 const active=visibleLegal.some(m=>same(m.target,pos)), occupied=visualState.ends.some(e=>same(e,pos));
 socket(c,x,y,s,iso,active,same(hint?.target,pos),same(hover?.target,pos),tm,blocked,occupied);
 const signR=visualState.riders.filter(r=>same(r.to,pos)),undel=signR.filter(r=>r.status!=='done');
 if(signR.some(r=>r.status==='done')){const rrng=rng(hash(d+'/'+a.x+'/'+a.y)^seed);rrng();const hh=lerp(26.5,33.6,rrng());glow(c,x,y+(hh+11)*.01*s*iso,s*.21,'#ffcf6d4d');for(let j=-1;j<2;j++){const wx=x+s*j*.072,wy=y+(hh+7)*.01*s*iso;ell(c,wx,wy,s*.012,s*.017,'#ffe9a7')}}
 const badges=[];if(a.gate!=null)badges.push({gate:a.gate});if(a.oneWay)badges.push({oneWay:a.oneWay});if(a.phase!=null)badges.push({phase:a.phase});if(a.switch)badges.push({switch:a.switch});if(a.needs)badges.push({needs:a.needs});if(a.toggle)badges.push({toggle:a.toggle});if(a.unless)badges.push({unless:a.unless});
 const sign=undel.length?undel:signR,placement=roofSignLayout(x,y,s,sign.length,badges.length),m=active?visibleLegal.find(q=>same(q.target,pos)):null;
 if(placement.destination){const box=placement.destination;signals.push({box,syms:sign.map(r=>r.symbol),done:!undel.length,aboard:sign.some(r=>r.status==='aboard')});lastSignBoxes.push({...box,m})}
 for(let j=0;j<badges.length;j++){let v=badges[j],box=placement.rules[j];signals.push({box,rule:v,blocked:(v.phase!=null&&visualState.moves%2!==v.phase)||(v.needs&&!visualState.switches.includes(v.needs))||(v.gate!=null&&visualState.delivered<v.gate)||(v.unless&&visualState.switches.includes(v.unless))});lastSignBoxes.push({...box,m})}
 // Wisps from actual vents. Fully disabled by reduced-motion setting.
 if(!opts.reducedMotion&&(d===0||d===2)){
 const z=hash(d+'/'+a.x+'/'+a.y)^seed, rrng=rng(z), hw=lerp(32.4,39.6,rrng()),hh=lerp(26.5,33.6,rrng()),typ=(z>>>8)%31;
 if((d===0&&typ%3===1)||(d===2&&typ%3!==0)){let bx=x+s*(typ%2?-hw+11:hw-10)/100,by=y+s*iso*(-hh+1)/100;for(let j=0;j<3;j++){let f=(tm*.00023+j*.335+(i*.147))%1;c.globalAlpha=(1-f)*.23;ell(c,bx+f*s*.10+Math.sin(f*4+i)*s*.012,by-f*s*.29,s*(.015+.05*f),s*(.012+.033*f),'#e7e5d7')}c.globalAlpha=1}}
 }
 drawBridge(c,pts[0],pts[1],s,opts.theme||0,pp,anim);
 const riders=drawR,crew=[];
 const actorScale=clamp(s/70,.86,2.32);
 for(const r of riders){
 const sym=r.symbol||0;if(r.status==='done')continue;
 let x,y,walk=false;
 if(r.status==='waiting'){
 let group=riders.filter(oth=>oth.status==='waiting'&&same(oth.from,r.from)),jj=group.indexOf(r);
 let v=xy(...r.from);x=v.x-s*.18+jj*actorScale*7.8;y=v.y-s*.025+(jj%2)*actorScale*1.7;
 }else{
 const e=r.end,pin=pts[e],other=pts[1-e],n=lerp(.135,.27,riders.filter(oth=>oth.status==='aboard'&&oth.end===e).indexOf(r)>0?1:0);
 x=pin.x+(other.x-pin.x)*n;y=pin.y+(other.y-pin.y)*n-actorScale*2;const otherSeat=riders.filter(oth=>oth.status==='aboard'&&oth.end===e);if(otherSeat.length>1){let offset=(otherSeat.indexOf(r)===0?-1:1)*Math.min(s*.13,actorScale*6.6);x+=offset;y+=otherSeat.indexOf(r)*actorScale*1.6;}
 }
 if(anim&&!opts.reducedMotion){const old=anim.from.riders.find(q=>q.id===r.id),now=state.riders.find(q=>q.id===r.id);
 if(old?.status==='waiting'&&now?.status==='aboard'&&raw>.70){const v=xy(...r.from),q=pts[now.end],other=pts[1-now.end],f=clamp((raw-.70)/.30,0,1);x=lerp(v.x-s*.18,q.x+(other.x-q.x)*.14,f);y=lerp(v.y-s*.025,q.y+(other.y-q.y)*.14-actorScale*2,f);walk=true}
 if(old?.status==='aboard'&&now?.status==='done'&&raw>.67){const q=pts[old.end],other=pts[1-old.end],v=xy(...now.to),f=clamp((raw-.67)/.33,0,1);x=lerp(q.x+(other.x-q.x)*.11,v.x+s*.19,f);y=lerp(q.y+(other.y-q.y)*.11,v.y-s*.08,f);walk=true}
 }
 crew.push({x,y,sym,walk})
 }
 crew.sort((a,b)=>a.y-b.y);for(const q of crew)courier(c,q.x,q.y,actorScale,q.sym,tm,q.walk,opts.character||0,1);
 // Paint all information last, above bridge metal, architecture and smoke so
 // locks and flags stay readable under every bridge rotation.
 for(const a of signals){if(a.rule)ruleBadge(c,a.box,a.rule,visualState,a.blocked);else marker(c,a.box,a.syms,a.done,a.aboard)}
 const busy=signals.map(a=>a.box);for(const m of visibleLegal){const q=xy(...m.target);busy.push({...q,w:s*.25,h:s*.25})}for(const q of crew)courierStamp(c,q,s,actorScale,busy,W,H);
 // A ring of brass filings only on lock, ticket-shaped sparkle on each successful delivery.
 if(anim&&raw>.70&&!opts.reducedMotion){const f=(raw-.70)/.30,pt=pts[anim.move.end];c.globalAlpha=(1-f)*.85;for(let j=0;j<9;j++){let a=j*TAU/9+.31;line(c,pt.x+Math.cos(a)*s*(.10+f*.08),pt.y+Math.sin(a)*s*(.07+f*.05),pt.x+Math.cos(a)*s*(.12+f*.14),pt.y+Math.sin(a)*s*(.085+f*.10),'#ffdf90',.9+1.2*(1-f))}c.globalAlpha=1}
 if(deliveryStart>=0&&!opts.reducedMotion){const f=(t-deliveryStart)/1150;if(f>=0&&f<1){for(const delivery of deliveryPoints){const pt={...xy(...delivery.to),symbol:delivery.symbol};c.globalAlpha=(1-f)*.80;for(let j=0;j<8;j++){const a=j*TAU/8,xx=pt.x+Math.cos(a)*s*(.09+.25*f),yy=pt.y+Math.sin(a)*s*(.05+.19*f)-s*.19*f;ticketMark(c,xx,yy,Math.max(1.3,s*.032*(1-.5*f)),pt.symbol,ticket[pt.symbol%6])}}c.globalAlpha=1}}
 if(state.won&&!opts.reducedMotion&&victoryStart>=0){const f=clamp((t-victoryStart)/1300,0,1);if(f>0&&f<1){for(let j=0;j<28;j++){const vx=((j*.618033)%1-.5)*W*.72,yy=H*(.28+((j*.3467)%1)*.31)+H*(f*f*.27-f*.46),xx=W*.5+vx*(.6+f);c.save();c.globalAlpha=Math.sin(f*PI)*.92;c.translate(xx,yy);c.rotate(j+f*4);rect(c,-1.2,-2.6,2.4,5.2,[p[8],ticket[0],'#f4da93','#c5fbea'][j%4]);c.restore()}}}
 c.globalAlpha=1;
 }
 function hitTest(clientX,clientY){if(!layout||!lastMoves.length)return null;
 const b=canvas.getBoundingClientRect();if(!b.width||!b.height)return null;
 const x=(clientX-b.left)*W/b.width,y=(clientY-b.top)*H/b.height;if(x<0||y<0||x>W||y>H)return null;
 // Exact sign rectangles win over the nearest-circle fallback. An inactive
 // sign never silently acts on a different neighbouring legal roof.
 for(const b of lastSignBoxes)if(contains(b,x,y))return b.m||null;
 let best=null,dd=Infinity;const reach=Math.max(22,layout.s*.425);
 for(const m of lastMoves){const q=layout.xy(...m.target),dist=Math.hypot(x-q.x,y-q.y);if(dist<dd&&dist<=reach){dd=dist;best=m}}return best
 }
 return {resize,draw,hitTest,project(x,y){return layout?.xy(x,y)||null},destroy(){cached=null;layout=null;cacheLevel=null;lastMoves=[]}}
}
