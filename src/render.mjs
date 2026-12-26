/*
 * ROOFSTEP / Atelier of Small Machines
 * Original vector-painted dioramas. All measurements in logical CSS pixels;
 * metalwork is drawn in a 100-unit miniature workshop coordinate system.
 */
const TAU=Math.PI*2, PI=Math.PI, clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n)), lerp=(a,b,f)=>a+(b-a)*f;
const loc=p=>p[0]+','+p[1], same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
const ticket=['#ff796a','#70dcfa','#ffd369','#cb9bff','#87df9a','#fb94c2'];
const paint=['#ffc63d','#e99160','#71dfcf','#ebdfc9']; 
// Sky, horizon, chasm, distant steel, lit wall, dark wall, roof highlight, roof, accent.
const dyes=[
 ['#152d41','#9a7369','#163239','#48616b','#956d57','#503e3a','#9db5b2','#597777','#f1bb74'],
 ['#214249','#caa880','#243d40','#657670','#b78860','#60514b','#9ac6a9','#548c83','#f7a878'],
 ['#2d2839','#c48062','#2a2934','#6c5660','#8b6558','#493f46','#a8a2a3','#646570','#ff9e59'],
 ['#153c58','#99c3ca','#173e51','#517c8a','#8e8d79','#4b6267','#9bbac6','#5b879a','#f7c178'],
 ['#342848','#ba93b0','#30293c','#776680','#997d85','#55455e','#c3abbc','#877592','#e7c984'],
 ['#102e40','#69a99a','#112c38','#416573','#6c8c85','#344e58','#a5c4ba','#598885','#8defcb']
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
function glow(c,x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#00000000');rect(c,x-r,y-r,2*r,2*r,g)}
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
// Landmark silhouettes are separately drafted for the six wards, never downloaded.
function skyline(c,w,h,d,p,R){
 const top=grad(c,0,0,0,h,[p[0],p[1],p[3],p[2]]);rect(c,0,0,w,h,top);
 const sunX=w*(d%2?.24:.74),sunY=h*.19; glow(c,sunX,sunY,Math.max(w,h)*.42,d===5?'#71f1bb50':'#ffd79744');
 circ(c,sunX,sunY,Math.min(h*.062,35),d===5?'#bce3c6a0':'#ffe6b7b0');
 if(d===5)for(let k=0;k<8;k++){c.beginPath();c.moveTo(0,h*(.04+k*.007));c.bezierCurveTo(w*.29,h*(.40-k*.024),w*.45,-h*.13,w,.16*h);c.strokeStyle='rgba(104,234,189,'+(.037+k*.004)+')';c.lineWidth=h*.035;c.stroke()}
 // Wisps and layered aerial perspective. Keep the silhouetted skyline far behind the rooftops.
 for(let i=0;i<40;i++){const x=R()*w,y=R()*h*.40;ell(c,x,y,12+R()*80,1.4+R()*2.2,'#f9d8bd12')}
 for(let layer=0;layer<3;layer++){
 const base=h*(.28+layer*.14),mean=Math.max(11,Math.min(32,w/37))*(.8+layer*.3);
 for(let x=-mean;x<w+mean;){const bw=mean*(.52+R()*1.08),bh=mean*(.35+R()*1.73),y=base-bh;
 c.globalAlpha=.42+layer*.22;const col=layer===0?p[3]:layer===1?p[2]:p[0];
 rect(c,x,y,bw,bh+h,col);
 const k=Math.floor(R()*7);if(k<2)path(c,[x-1,y,x+bw*.48,y-bw*.6,x+bw+1,y],col);else if(k===2){ell(c,x+bw*.5,y,bw*.4,bw*.40,col);finial(c,x+bw*.5,y-bw*.38,bw*.21,.65)}
 else if(k===3||d===2){rect(c,x+bw*.16,y-bw*.59,bw*.15,bw*.61,col);rect(c,x+bw*.14,y-bw*.60,bw*.19,bw*.05,col)}
 if(d===3&&k>3){line(c,x,y,x+bw*.6,y-bw*.84,col,1.25);line(c,x+bw*.6,y-bw*.84,x+bw*.6,y,col,1.5)}
 for(let i=0;i<3;i++)if(R()<.6)rect(c,x+(.1+i*.27)*bw,y+bh*(.19+R()*.22),bw*.07,Math.max(1,bw*.1),layer<2?'#f7d8ac42':'#eebb8255');
 c.globalAlpha=1;x+=bw*.94;
 }}
 // Vertical dusted light conceals distant detail but not active play.
 rect(c,0,0,w,h,grad(c,0,h*.23,0,h,['#102b3400',p[2]+'33',p[2]+'e3']));
}
function mailship(c,x,y,sc,p){
 c.save();c.translate(x,y);c.scale(sc,sc);c.globalAlpha=.72;
 path(c,[-18,1,-29,-7,-29,-1,-21,4,-28,9,-20,8,-14,3],p[3],'#62706d',.78);
 c.beginPath();c.moveTo(-22,0);c.bezierCurveTo(-15,-12,7,-13,22,-4);c.quadraticCurveTo(29,.1,18,4.4);c.bezierCurveTo(4,11,-14,9,-22,0);c.closePath();c.fillStyle=grad(c,0,-12,0,9,['#d6bd98','#b99574','#776e62']);c.fill();c.strokeStyle='#53636a';c.lineWidth=.85;c.stroke();
 for(let i of [-13,-6,3,12]){c.beginPath();c.moveTo(i,-8+(Math.abs(i)*.19));c.quadraticCurveTo(i+3,-2,i+.7,6-Math.abs(i)*.09);c.strokeStyle='#ead3a690';c.lineWidth=.68;c.stroke()}
 line(c,-14,4,-5,13,'#5d655e',.7);line(c,12,5,4,13,'#5d655e',.7);path(c,[-9,11,8,11,6,14,-5,14],p[2],'#9c8b6c',.7);rect(c,-1,10,5,2,'#baa787');c.restore()
}
function landmark(c,w,h,d,p){
 const k=clamp(Math.min(w/650,h/380),.54,1.65),x=w*(d%2===0?.12:.79),y=h*(.55+(d%3)*.035);c.save();c.translate(x,y);c.scale(k,k);
 const sh=p[2],edge=p[3];c.globalAlpha=.73;
 if(d===0){
 // The lamplighters' municipal belfry: lantern, mansard, winding crown.
 path(c,[-20,18,-20,-22,-12,-29,-12,-63,-8,-69,-7,-82,0,-94,7,-82,8,-69,12,-63,12,-29,20,-22,20,18],sh);
 line(c,0,-93,0,-104,sh,1.5);circ(c,0,-105,1.7,p[8]);for(let k=-1;k<=1;k++){rr(c,k*5-1.6,-77,3.3,7,1.3,'#e3bc8466')}
 clockFace(c,0,-52,6);metal(c,-12,-64,24,1.7);line(c,-12,-36,12,-36,edge,2);for(let n=-1;n<=1;n++)rr(c,n*6-1.5,-25,3,7,1.4,edge)
 }else if(d===1){
 for(let q=-1;q<=1;q++){const xx=q*21,yy=q===0?-21:0;rect(c,xx-12,yy-39,24,60,sh);c.beginPath();c.moveTo(xx-14,yy-40);c.bezierCurveTo(xx-13,yy-49,xx-3,yy-51,xx,yy-61);c.bezierCurveTo(xx+3,yy-51,xx+12,yy-50,xx+14,yy-40);c.fillStyle=edge;c.fill();finial(c,xx,yy-60,8,.7);for(let j=-1;j<2;j++)rr(c,xx+j*6-1.5,yy-35,3.3,9,1.55,edge)}
 }else if(d===2){
 for(let q=0;q<3;q++){const xx=q*15-20,yy=-42-q%2*22;path(c,[xx-4,9,xx-2,yy,xx+3,yy,xx+6,10],sh);for(let j=0;j<3;j++)rect(c,xx-2.8,yy+4+j*10,6.8,2,edge);ell(c,xx+.4,yy,3.8,1,p[8]);}
 path(c,[-39,15,-39,-18,-26,-27,-26,-20,-13,-30,-13,-21,0,-29,0,15],sh);for(let q=0;q<6;q++)rr(c,-36+q*5,-11,2.4,4,1,p[8]+'66')
 }else if(d===3){
 for(let i=0;i<2;i++){c.save();c.translate(i*53,i*9);let hh=64-i*19;path(c,[-5,14,-2,-hh,2,-hh,6,14],sh);path(c,[-8,-hh+2,-7,-hh-2,42,-hh-16,46,-hh-13],sh);line(c,-2,-hh+18,40,-hh-13,sh,1.4);line(c,42,-hh-13,42,-hh+18,edge,.9);path(c,[39,-hh+18,45,-hh+18,46,-hh+23,38,-hh+23],sh);for(let j=1;j<7;j++)line(c,-4,-hh+j*8,3,-hh+j*8+5,edge,.7);c.restore()}
 }else if(d===4){
 path(c,[-17,17,-17,-15,-9,-24,-9,-59,-5,-66,0,-92,5,-66,9,-59,9,-24,17,-15,17,17],sh);clockFace(c,0,-47,6.5);finial(c,0,-90,8,.6);for(let q of [-1,1]){rect(c,q*19-3,-26,6,40,sh);path(c,[q*19-5,-26,q*19,-45,q*19+5,-26],sh)}
 }else{
 for(let q=-1;q<=1;q++){const hh=q===0?78:45,xx=q*21;path(c,[xx-5,15,xx-1.5,-hh,xx+1.5,-hh,xx+5,15],sh);for(let j=0;j<4;j++)ell(c,xx,-hh+5+j*7,4.2+j*1.6,1.65,edge);circ(c,xx,-hh-1,2.3,p[8]);line(c,xx,-hh+13,xx-22,5,edge,.55)}
 }c.restore()
}
function backdrop(c,w,h,d,p,sz,seed){
 const R=rng(seed^87193);skyline(c,w,h,d,p,R);
 // Telegraph poles and suspended wires form the framing, never suggested gameplay edges.
 function wires(x,y,xx,yy,sag){for(let j=0;j<2;j++){c.beginPath();c.moveTo(x,y+j*4);c.quadraticCurveTo((x+xx)/2,(y+yy)/2+sag,xx,yy+j*4);c.strokeStyle='#122f38a8';c.lineWidth=1.1;c.stroke()}}
 landmark(c,w,h,d,p);if(d===0||d===1||d===3)mailship(c,w*(d===1?.69:.20),h*.15,clamp(Math.min(w,h)/470,.52,1.25),p);
 wires(-10,h*.10,w*.34,-12,h*.06);wires(w*.72,-9,w+8,h*.16,h*.055);
 // Receding rooftops, separated stylistically from the playable enameled roofs.
 const u=Math.max(13,Math.min(38,sz*.29));
 for(let row=0;row<5;row++){const y=h*(.38+row*.16);for(let x=-u;x<w+u;){
 let bw=u*(.7+R()*1.5),hh=u*(.3+R()*.65),yy=y+(R()-.5)*u*1.6;
 const col=['#354c50','#445759','#465859','#364b52'][(R()*4)|0];c.globalAlpha=.37;
 path(c,[x,yy,x+bw*.12,yy-hh*.48,x+bw*.86,yy-hh*.55,x+bw,yy-hh*.12,x+bw*.88,yy+hh*.2,x+bw*.08,yy+hh*.24],col);
 path(c,[x+bw*.08,yy+hh*.24,x+bw*.88,yy+hh*.2,x+bw*.88,yy+hh*2.88,x+bw*.11,yy+hh*3.1],'#1b303a');
 for(let i=1;i<5;i++){line(c,x+bw*.12,yy-hh*.45+i*hh*.1,x+bw*.84,yy-hh*.52+i*hh*.1,'#c9b49c53',.65);if(R()<.40)rect(c,x+bw*.16*i,yy+hh*.29,2.2,2,'#e1ba7d')}
 for(let f=1;f<3;f++)for(let j=1;j<5;j++){if((row+f+j)%3!==1)rect(c,x+bw*.16*j,yy+hh*(.38+.53*f),Math.max(1,bw*.05),Math.max(.7,hh*.10),(f+j)%4?'#7d8b744f':'#e0ad76aa')}
 if(R()<.55){rect(c,x+bw*.68,yy-hh*.74,3.1,hh*.48,'#243b43');rect(c,x+bw*.68-.9,yy-hh*.74,4.7,1.5,'#798277')}
 c.globalAlpha=1;x+=bw*.86;
 }}
 const v=c.createRadialGradient(w*.50,h*.42,Math.min(w,h)*.25,w*.5,h*.48,Math.max(w,h)*.75);v.addColorStop(0,'#142d3100');v.addColorStop(1,'#0b182c83');rect(c,0,0,w,h,v);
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
function cityFloor(c,w,h,ss,centers,p,d,seed){
 const R=rng(seed^99315),s=Math.min(ss,170);
 // The tram viaduct disappears into haze between rear buildings.
 const deckY=h*(d===3?.79:.69),pitch=clamp(s*.52,28,69),rise=pitch*.34,far='#31464c',edge=p[3];
 c.save();c.translate(-pitch,deckY);c.transform(1,-.068,0,1,0,0);c.globalAlpha=.57;
 for(let x=0;x<w+pitch*4;x+=pitch){c.beginPath();c.moveTo(x,0);c.lineTo(x+pitch,0);c.lineTo(x+pitch,pitch*.68);c.lineTo(x+pitch*.85,pitch*.68);c.lineTo(x+pitch*.85,rise+4);c.bezierCurveTo(x+pitch*.83,4,x+pitch*.20,4,x+pitch*.18,rise+4);c.lineTo(x+pitch*.18,pitch*.68);c.lineTo(x,pitch*.68);c.closePath();c.fillStyle=far;c.fill();
 line(c,x,0,x+pitch,0,edge,2);line(c,x,3,x+pitch,3,'#b3a68e',.6);
 line(c,x+pitch*.05,6,x+pitch*.05,pitch*.60,'#4e6160',1.25);
 for(let j=0;j<3;j++){line(c,x+j*pitch/3,-3,x+j*pitch/3,-.6,edge,1)}
 if((Math.floor(x/pitch)+d)%3===1){const xx=x+pitch*.65;line(c,xx,-2,xx,-7,far,1);ell(c,xx,-7,1.3,1.7,'#dbbd85');glow(c,xx,-7,5.5,'#ffb67364')}}
 line(c,0,-3,w+pitch*4,-3,edge,.85);c.restore();
 // Warm amber light at street level unifies the plinths into one inhabited district.
 // Paving is deliberately fine and offset: no lines directly link route targets.
 for(const q of centers){
 const baseX=q.x+ss*.06,baseY=q.y+ss*.61;
 const g=c.createRadialGradient(baseX,baseY,ss*.08,baseX,baseY,ss*.71);g.addColorStop(0,p[5]+'bb');g.addColorStop(.56,p[2]+'73');g.addColorStop(1,p[2]+'00');
 c.save();c.translate(baseX,baseY);c.scale(1,.38);c.translate(-baseX,-baseY);c.fillStyle=g;c.fillRect(baseX-ss*.72,baseY-ss*.72,ss*1.44,ss*1.44);c.restore();
 const x0=baseX-ss*.36,yy=baseY+ss*.015;
 for(let j=0;j<5;j++){for(let i=0;i<9;i++){let x=x0+(i+(j%2)*.5)*ss*.07,y=yy+j*ss*.018;c.globalAlpha=.08+R()*.12;line(c,x,y,x+ss*.029,y-ss*.001,p[8],.68)}}
 c.globalAlpha=1;
 const lx=q.x+(q.i%2?-.37:.38)*ss,ly=baseY+ss*.02;
 // Street lamps are unmistakably below the playable roof, unlike dispatch pennants.
 line(c,lx,ly,lx,ly-ss*.083,'#20343b',Math.max(1,ss*.012));
 line(c,lx-.3,ly-ss*.027,lx-.3,ly-ss*.071,'#afa58a',.6);ell(c,lx,ly-ss*.083,ss*.011,ss*.014,'#dfba7d');glow(c,lx,ly-ss*.083,ss*.065,'#ffd1824c');
 c.save();c.globalAlpha=.6;line(c,lx-ss*.019,ly,lx+ss*.018,ly,far,ss*.016);c.restore()
 }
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
function lowerFacade(c,hw,hh,depth,cut,d,p,t){
 const left=-hw+cut*.4+3.1,right=hw-cut+2.7,top=hh+depth-2,deep=25+(t%4)*4.7;
 const base=grad(c,0,top,0,top+deep,[p[5],p[5],p[2]]),side=grad(c,0,top,0,top+deep,[p[5],p[2],p[2]]);
 path(c,[left,top,right,top,right,top+deep,left,top+deep],base,'#243b413d',.5);
 path(c,[right,top,hw+2.6,top-cut,hw+2.6,top+deep-cut,right,top+deep],side);
 // Mortar and stone corner quoins. Deep lower storeys fade naturally into the streets.
 c.save();c.globalAlpha=.42;for(let i=0;i<5;i++){line(c,left,top+i*5,right,top+i*5,'#9b8b76',.5);for(let j=0;j<5;j++){let xx=left+(j+(i%2)*.49)*13;if(xx<right)line(c,xx,top+i*5,xx,top+i*5+4.9,'#928473',.45)}}c.restore();
 const n=3+t%2,step=(right-left-12)/n;
 for(let j=0;j<n;j++){const wx=left+6+step*(.5+j),wy=top+5.5,ww=Math.min(8.8,step*.60),wh=d===4?10.3:8.6;
 const on=(t+j)%3!==0;rr(c,wx-ww/2-1,wy-.8,ww+2,wh+2.2,d===1||d===4?4.7:1,'#96816a');rr(c,wx-ww/2,wy,ww,wh,d===1||d===4?4:1,on?p[8]:'#546468');rect(c,wx-ww/2,wy+wh*.49,ww,.75,'#52483f');rect(c,wx-.48,wy+.7,.96,wh-.7,'#52483f');
 path(c,[wx-ww/2-1.4,wy+wh,wx+ww/2+1.5,wy+wh,wx+ww/2+2,wy+wh+1.9,wx-ww/2-1,wy+wh+1.9],p[4]);
 if(on){glow(c,wx,wy+wh*.5,ww*1.40,'#ffb34e33');rect(c,wx-ww/2+.6,wy+1,ww*.32,wh*.35,'#ffe9a7bb')}
 if(t%3===0&&j===0){path(c,[wx-ww*.67,wy-1,wx-ww*.49,wy-3,wx+ww*.46,wy-3,wx+ww*.67,wy-1],p[7])}
 }
 // Copper rainwater pipe, vent duct and cast iron flanges add scale.
 const dx=right-2.3;line(c,dx,top+1,dx,top+deep-3,'#302f2e',1.8);line(c,dx-.38,top+.4,dx-.38,top+deep-4,'#aaa080',.85);
 for(let j=0;j<3;j++)rect(c,dx-1.25,top+4+j*8,2.3,.85,'#d1af7b');
 if(d===3||d===2){for(let j=0;j<2;j++){line(c,left+j*8,top+4,left+(j+1)*8,top+15,p[4],1.2);line(c,left+(j+1)*8,top+15,left+(j+2)*8,top+4,p[4],1.2)}}
 // A band of local haze below the cornice prevents stacks from competing with their sockets.
 rect(c,left,top+deep-8,right-left,8,grad(c,0,top+deep-8,0,top+deep,[p[2]+'00',p[2]+'aa']));
}
function building(c,ax,ay,s,iso,d,p,seed,anchor,idx){
 const R=rng(seed),t=(seed>>>8)%31, hw=lerp(32.4,39.6,R()),hh=lerp(26.5,33.6,R()),cut=lerp(3,8.5,R()),depth=lerp(10,18,R());
 const dx=2.7,dy=depth,yf=hh-1,pts=[-hw+cut,-hh,hw-cut*.5,-hh,hw,-hh+cut*.6,hw,hh-cut,hw-cut,hh,-hw+cut*.4,hh,-hw,hh-cut*.75,-hw,-hh+cut];
 c.save();c.translate(ax,ay);c.scale(s/100,s/100*iso);
 lowerFacade(c,hw,hh,depth,cut,d,p,t);
 // Cast architectural shadow and lower ledge.
 c.save();c.translate(dx+4,dy+5);path(c,pts,'#102b3477');c.restore();
 path(c,[-hw,hh-cut,hw,hh-cut,hw+dx,hh+dy-cut,hw-cut+dx,hh+dy,-hw+cut*.4+dx,hh+dy,-hw+dx,hh+dy-cut*.75],p[5],'#27383b',1.4);
 path(c,[-hw+cut*.4,hh,hw-cut,hh,hw-cut+dx,hh+dy,-hw+cut*.4+dx,hh+dy],grad(c,0,hh,0,hh+dy,[p[5],p[4],p[5]]));
 path(c,[hw,-hh+cut*.6,hw,hh-cut,hw-cut,hh,hw-cut+dx,hh+dy,hw+dx,hh+dy-cut,hw+dx,-hh+cut*.6+dy],p[5]);
 for(let f=0;f<3;f++)line(c,-hw+4+dx,hh+dy*(.29+f*.23),hw-cut+dx,hh+dy*(.29+f*.23),'#d7bd9955',.7);
 for(let j=0;j<6;j++){
 const wx=-hw+7+j*(2*hw-16)/6,ww=Math.max(2.6,(hw*2-15)/6*.54),wy=yf+3,wh=depth*.51;
 rr(c,wx+1,wy,ww,wh+1,.9,'#293639');rr(c,wx+1.6,wy+.65,ww-1.1,wh-.3,.5,(j+t)%4===1?'#e7b77b':(j+t)%4===2?'#857e6c':'#56605d');
 line(c,wx+ww*.62,wy+.7,wx+ww*.62,wy+wh,'#504c43',.65);line(c,wx+1,wy+wh*.43,wx+ww+.6,wy+wh*.43,'#504c43',.65);
 }
 path(c,pts,p[8],'#2c4246',1.8);c.save();c.scale(.971,.958);path(c,pts,grad(c,-hw,-hh,hw*.54,hh,[p[6],p[7],p[7]]),'#e9dfc372',.75);c.clip();
 // Seamed sheet metal, wood dock, or decorative glass panes. Vary layout, not just color.
 const horiz=d===3||d===1&&(t%3===0), spacing=d===3?5.8:d===4?8:4.2;
 if(horiz){for(let y=-hh+3;y<hh;y+=spacing){line(c,-hw+1,y,hw-1,y,'#2c3c414a',1);line(c,-hw+1,y+.75,hw-1,y+.75,'#fcebd53f',.75);if(d===3)for(let k=0;k<4;k++){const a=R()*60-28;line(c,a,y+2,a+lerp(2,7,R()),y+2,'#3a526236',.5)}}}
 else {for(let x=-hw+2;x<hw;x+=spacing){line(c,x,-hh,x,hh,'#263b3b44',1);line(c,x+.85,-hh,x+.85,hh,'#fbeccc4d',.8)}
 for(let j=-1;j<2;j++)line(c,-hw,j*12.7+3.3,hw,j*12.7+2.8,'#30474a3e',.58)}
 if(d===4)for(let i=-hw*3;i<hw;i+=15)line(c,i,-hh,i+hh*2,hh,'#dfc8c739',.68);
 for(let i=0;i<35;i++){let x=R()*hw*2-hw,y=R()*hh*2-hh;line(c,x,y,x+R()*3+.3,y+R()*.3,'#f9e5bc29',.55)}
 c.restore(); // roof clip
 roofTrim(c,d,p,t,hw,hh);
 // Enamel rim with dings and bronze corner straps.
 line(c,-hw+cut+1,-hh+1,hw-cut*.5-1,-hh+1,'#f4e3ba9a',1.2);line(c,-hw+3,hh-.7,hw-cut,hh-.7,'#344e4f',1.1);
 metal(c,-hw+2,hh-5.0,12,2.1);metal(c,hw-15,hh-5,10,2.1);
 for(const [x,y] of [[-hw+cut+1,-hh+3],[hw-cut-1,-hh+3],[-hw+4,hh-4],[hw-cut,hh-4]])bolt(c,x,y,1);
 // Personal details occupy the rim: gabled skylights, market awnings, flues, cranes, or coils.
 machine(c,d,t%2?-hw+11:hw-10,-hh+8,t,p);
 if(t%3!==0){const x=t%2?hw-10:-hw+10; const y=hh-10;
 if(t%4===0)pipeStack(c,x,y,.54);else {rr(c,x-4,y-2,9,5,1.1,'#445654',p[6],.8);for(let j=0;j<4;j++)line(c,x-2+j*1.4,y-1,x-2+j*1.4,y+2,'#9bafa2',.63)}}
 // A manufacturing stamp sits unobtrusively on every plinth.
 const by=hh-7.5;rr(c,-7,by,14,4.3,.8,'#35494b');c.fillStyle='#ded0a9';c.font='bold 3.8px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(String(idx+1).padStart(2,'0'),0,by+2.2); 
 c.restore();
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
// The ticket itself is a die-cut enamel pennant on a separate short pole.
// Side cut and inner outline keep it legible with or without color.
function marker(c,x,y,s,syms,done,tm){
 if(!syms.length)return;
 c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';
 const n=syms.length,ww=n*14+4, yy=-18;
 ell(c,2,1.2,4.8,1.65,'#30434c70');metal(c,-2,-1,4,2);
 line(c,0,-1,0,yy-5,'#293c43',2.4);line(c,-.55,-1,-.55,yy-5,'#e9c99a',.85);
 c.save();c.translate(-ww*.5,yy);path(c,[0,-6,ww-2,-6,ww,-3,ww,6,ww-2,7,0,7,-2,4,-2,-3],done?'#5c7975':'#243b43','#f1d3a0',1.15);
 for(let i=0;i<n;i++)ticketMark(c,6+i*14,.35,4.6,syms[i],done?'#acc6ad':ticket[syms[i]%6]);c.restore();
 circ(c,0,yy-7.7,1.4,done?'#cdf1ae':'#ffce87');
 c.restore()
}
function ruleBadge(c,x,y,s,a,state,blocked,d){
 const typ=a.gate!=null?'gate':a.oneWay?'one':a.phase!=null?'phase':a.switch?'switch':a.needs?'needs':null;
 if(!typ)return; c.save();c.translate(x,y);c.scale(s,s);const ink=blocked?'#ffb9a2':'#b9edcb';
 rr(c,-7.6,-7.2,15.2,14.4,3.2,'#273b42','#d8c096',1.0);
 if(typ==='one'){c.rotate(({E:0,S:1,W:2,N:3})[a.oneWay]*PI/2);path(c,[-4,-1.3,.8,-1.3,.8,-4.1,5,0,.8,4.1,.8,1.3,-4,1.3],ink)}
 else if(typ==='phase'){circ(c,0,0,4.7,null,ink,1);c.beginPath();c.moveTo(0,0);c.arc(0,0,3.4,a.phase===0?-PI/2:PI/2,a.phase===0?PI/2:PI*1.5);c.closePath();c.fillStyle=ink;c.fill();line(c,0,-3.8,0,3.8,ink,.65)}
 else if(typ==='switch'){line(c,-4,3,3,3,ink,1.4);line(c,-2,2.5,state.switches.includes(a.switch)?3:-4,-3,ink,1.5);circ(c,state.switches.includes(a.switch)?3:-4,-3,1.8,ink)}
 else if(typ==='needs'){circ(c,-1.8,-1.6,2.3,null,ink,1.2);line(c,-.1,0,3.7,3.7,ink,1.5);line(c,2.8,2.9,4.4,1.5,ink,1.4)}
 else {rr(c,-4.9,-1.7,9.8,7.2,1.4,ink);c.beginPath();c.arc(0,-2.2,3.1,PI,TAU);c.strokeStyle=ink;c.lineWidth=1.6;c.stroke();c.fillStyle='#233940';c.font='bold 6.7px sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillText(String(a.gate),0,2.3)}
 if(a.switch||a.needs){const k=a.switch||a.needs;rr(c,3.6,-7.2,6.4,7.2,1.3,ink,'#293c43',.65);c.fillStyle='#21363e';c.font='bold 6.3px monospace';c.textBaseline='middle';c.textAlign='center';c.fillText(String(k).slice(-1),6.8,-3.4)}
 c.restore()
}
function courier(c,x,y,size,symbol,tm,walk,variant,dir=1){
 c.save();c.translate(x,y);c.scale(size,size);c.lineJoin='round';c.lineCap='round';
 const col=ticket[symbol%6],phase=tm*.012+symbol*2.7,bob=walk?Math.sin(phase*2)*.7:Math.sin(tm*.0024+symbol)*.28;
 ell(c,1,1.1,5.9,1.9,'#17383c68');c.scale(dir,1);c.translate(0,bob);
 // An inked tiny letter carrier: brass-button coat, satchel, boots, dyed mail scarf.
 const foot=walk?Math.sin(phase)*2.1:0;line(c,-2,-4,-2.5-foot,.3,'#253943',2.45);line(c,1.5,-4,1.8+foot,.3,'#263941',2.4);
 rr(c,-4-foot,-.5,3.8,1.95,.75,'#34414a');rr(c,.6+foot,-.5,3.7,1.95,.75,'#34414a');
 const suit=['#28515d','#424b66','#3d5c53','#595069'][variant%4]||'#28515d';
 path(c,[-3.4,-12,1.8,-12,3.2,-9.6,4.2,-4.7,2.1,-3.15,-3.9,-3.65,-4.2,-7.2],suit,'#1c323b',.85);
 path(c,[-2.8,-10.8,-.4,-10.5,-1.7,-3.9,-4,-4.15],'#518087');line(c,1.2,-9.2,2.15,-4.1,'#83a09a',.6);
 line(c,-2,-10.7,2.8,-6.8,'#d7ad73',.9);rr(c,1.7,-7.9,4.1,4.7,.85,'#986647','#513e36',.65);line(c,2.1,-6.5,5.2,-6.5,'#deaa71',.65);
 let flutter=Math.sin(tm*.005+symbol)*1.5;
 c.beginPath();c.moveTo(-2.2,-11.8);c.quadraticCurveTo(-5.4,-10.8,-7.4,-12+flutter);c.quadraticCurveTo(-9.8,-13.6+flutter,-12,-12.1+flutter);
 c.lineTo(-10.8,-9.9+flutter);c.quadraticCurveTo(-8.1,-11.5+flutter,-6.2,-9.8);c.quadraticCurveTo(-4.4,-8.6,-2,-10.1);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#35404c';c.lineWidth=.54;c.stroke();
 ell(c,0,-13.6,3.25,3.6,'#edc3a0','#3d4146',.55);ell(c,2.9,-13.5,.9,.72,'#e1ac88');circ(c,1.75,-14.1,.39,'#302e31');
 rr(c,-3.7,-11.8,6.6,2.2,1.05,col,'#514853',.42);
 if(variant%4===2){ell(c,-.2,-16.3,3.55,2.25,'#b67e68');rr(c,-3.7,-16,7.3,1.15,.55,'#e0c3a3');circ(c,-1,-18.7,1.1,'#d7be95')}
 else{ell(c,-.5,-16.4,3.8,1.9,variant%4===3?'#293949':'#637579','#374b51',.65);path(c,[-3.8,-16.2,3.3,-16.1,5.1,-15.5,4.8,-15.1,-3.7,-15.3],variant%4===3?'#e4be66':'#4c575c');if(variant%4===1){circ(c,-.4,-15.9,1.23,'#c7ab73');circ(c,2,-15.9,1.05,'#b6d2c8')}else{circ(c,1.8,-16.7,.6,'#edc081')}}
 // Hand-stamped dispatch tag: the matching geometric emblem is readable without scarf color.
 rr(c,-4.2,-28,8.4,7.5,1.7,'#20343d','#ead4a6',.72);ticketMark(c,0,-24.3,2.65,symbol,col);
 c.restore()
}
function drawBridge(c,p0,p1,s,theme,progress,moving){
 const dx=p1.x-p0.x,dy=p1.y-p0.y,len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx),unit=s/100,L=len/unit;
 const gold=paint[theme%4]||paint[0], k=clamp(s*.12,5,21);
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
 c.setLineDash(strong?[s*.034,s*.042]:[s*.017,s*.056]);c.lineDashOffset=reduced?0:-tm*.008;c.strokeStyle=strong?'#fff0ae':'#abe7d6a5';c.lineWidth=clamp(s*(strong?.026:.014),1.25,4.8);c.stroke();
 if(strong){const a=a0+travel*.70,tip=xy(pv[0]+Math.cos(a),pv[1]+Math.sin(a));c.translate(tip.x,tip.y);c.rotate(Math.atan2(Math.cos(a)*iso*Math.sign(travel),-Math.sin(a)*Math.sign(travel)));path(c,[4,0,-3,-3,-2,0,-3,3],'#fff4bd')}
 c.restore()
}
function scaleToCanvas(canvas,cssW,cssH,dpr){
 const pw=Math.max(1,Math.round(cssW*dpr)),ph=Math.max(1,Math.round(cssH*dpr));
 if(canvas.width!==pw)canvas.width=pw;if(canvas.height!==ph)canvas.height=ph;
}
export function createRenderer(canvas){
 const c=canvas.getContext('2d',{alpha:false}); let W=1,H=1,dpr=1,lastSignBoxes=[],cached=null,cacheLevel=null,layout=null,lastMoves=[],cacheKey='',lastWon=false,victoryStart=-1,previousState=null,deliveryStart=-1,runtime=0,deliveryPoints=[],lastMoveKey='';
 function resize(){const b=canvas.getBoundingClientRect();const w=b.width||canvas.clientWidth,h=b.height||canvas.clientHeight;if(!w||!h)return;
 const dd=Math.min(2,globalThis.devicePixelRatio||1,Math.sqrt(2350000/(w*h)));
 if(W!==w||H!==h||dpr!==dd){W=w;H=h;dpr=dd;scaleToCanvas(canvas,W,H,dpr);cacheLevel=null}}
 function setup(level){
 const d=level.district|0, anchors=level.anchors, xs=anchors.map(a=>a.x),ys=anchors.map(a=>a.y);
 const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 const iso=.82,px=Math.min(18,W*.033),py=Math.min(15,H*.039);
 let s=Math.min((W-2*px)/(maxX-minX+1.04),(H-2*py)/(iso*(maxY-minY)+1.08));
 // Huge screens remain camera-like; a very small tutorial board shouldn't stretch into dinner plates.
 s=Math.max(6,Math.min(s,210,Math.max(108,Math.min(W,H)*.49)));
 let cx=W*.5-(maxX+minX)*.5*s, cy=H*.507-(maxY+minY)*.5*s*iso;
 const xy=(x,y)=>({x:cx+x*s,y:cy+y*s*iso});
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
 const level=state.level;if(cacheLevel!==level||cacheKey!==level.id){setup(level);previousState=null;lastWon=false;victoryStart=-1;deliveryStart=-1;lastMoveKey=''}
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
 if(previousState&&state.delivered>previousState.delivered){deliveryPoints=state.riders.filter(r=>r.status==='done'&&previousState.riders.find(o=>o.id===r.id)?.status!=='done').map(r=>({...xy(...r.to),symbol:r.symbol}));deliveryStart=t;lastMoveKey=currentMove}
 if(state.won&&!lastWon)victoryStart=t;lastWon=state.won;previousState=state;
 c.setTransform(1,0,0,1,0,0);c.drawImage(cached,0,0);c.setTransform(dpr,0,0,dpr,0,0);
 if(!opts.reducedMotion){
 // Intermittent warm windows in streets, behind rather than over game markers.
 for(let i=0;i<6;i++){const xx=W*((.037+i*.213)%1), yy=H*(.42+.5*((i*.726)%1));let alpha=(1+Math.sin(tm*.00055+i*1.6))*.12;c.globalAlpha=alpha;rect(c,xx,yy,2.2,2.9,'#ffdc93')} c.globalAlpha=1;
 }
 lastSignBoxes=[];const visibleLegal=anim&&raw<.95?[]:legal;
 const hover=opts.hover,hint=opts.hint;
 for(const m of visibleLegal){const marked=same(hint?.target,m.target)||same(hover?.target,m.target);if(marked||visibleLegal.length<=2)projectedArc(c,visualState,m,xy,s,iso,tm,marked,opts.reducedMotion)}
 for(const {x,y,a,i} of centers){
 const pos=[a.x,a.y], blocked=(a.gate!=null&&visualState.delivered<a.gate)||(a.phase!=null&&visualState.moves%2!==a.phase)||(a.needs&&!visualState.switches.includes(a.needs));
 const active=visibleLegal.some(m=>same(m.target,pos)), occupied=visualState.ends.some(e=>same(e,pos));
 socket(c,x,y,s,iso,active,same(hint?.target,pos),same(hover?.target,pos),tm,blocked,occupied);
 const signR=visualState.riders.filter(r=>same(r.to,pos)),undel=signR.filter(r=>r.status!=='done');
 if(signR.some(r=>r.status==='done')){const rrng=rng(hash(d+'/'+a.x+'/'+a.y)^seed);rrng();const hh=lerp(26.5,33.6,rrng());glow(c,x,y+(hh+11)*.01*s*iso,s*.21,'#ffcf6d4d');for(let j=-1;j<2;j++){const wx=x+s*j*.072,wy=y+(hh+7)*.01*s*iso;ell(c,wx,wy,s*.012,s*.017,'#ffe9a7')}}
 if(signR.length){const vs=clamp(s/100,.60,1.71), sign=undel.length?undel:signR;
 marker(c,x+s*.205,y-s*.13,vs,sign.map(r=>r.symbol),!undel.length,tm);
 if(active){const m=visibleLegal.find(q=>same(q.target,pos));lastSignBoxes.push({m,x:x+s*.205,y:y-s*.13-18*vs,w:(sign.length*7+5)*vs+2,h:9*vs+2})}}
 const badges=[];if(a.gate!=null)badges.push({gate:a.gate});if(a.oneWay)badges.push({oneWay:a.oneWay});if(a.phase!=null)badges.push({phase:a.phase});if(a.switch)badges.push({switch:a.switch});if(a.needs)badges.push({needs:a.needs});
 for(let j=0;j<badges.length;j++){let v=badges[j];ruleBadge(c,x+(-.24+j*.16)*s,y+s*.124,clamp(s/100,.64,1.37),v,visualState,(v.phase!=null&&visualState.moves%2!==v.phase)||(v.needs&&!visualState.switches.includes(v.needs))||(v.gate!=null&&visualState.delivered<v.gate),d)}
 // Wisps from actual vents. Fully disabled by reduced-motion setting.
 if(!opts.reducedMotion&&(d===0||d===2)){
 const z=hash(d+'/'+a.x+'/'+a.y)^seed, rrng=rng(z), hw=lerp(32.4,39.6,rrng()),hh=lerp(26.5,33.6,rrng()),typ=(z>>>8)%31;
 if((d===0&&typ%3===1)||(d===2&&typ%3!==0)){let bx=x+s*(typ%2?-hw+11:hw-10)/100,by=y+s*iso*(-hh+1)/100;for(let j=0;j<3;j++){let f=(tm*.00023+j*.335+(i*.147))%1;c.globalAlpha=(1-f)*.23;ell(c,bx+f*s*.10+Math.sin(f*4+i)*s*.012,by-f*s*.29,s*(.015+.05*f),s*(.012+.033*f),'#e7e5d7')}c.globalAlpha=1}}
 }
 drawBridge(c,pts[0],pts[1],s,opts.theme||0,pp,anim);
 const riders=drawR,crew=[];
 const actorScale=clamp(s/88,.71,2.05);
 for(const r of riders){
 const sym=r.symbol||0;if(r.status==='done')continue;
 let x,y,walk=false;
 if(r.status==='waiting'){
 let group=riders.filter(oth=>oth.status==='waiting'&&same(oth.from,r.from)),jj=group.indexOf(r);
 let v=xy(...r.from);x=v.x-s*.18+jj*actorScale*7.8;y=v.y-s*.025+(jj%2)*actorScale*1.7;
 }else{
 const e=r.end,pin=pts[e],other=pts[1-e],n=lerp(.135,.27,riders.filter(oth=>oth.status==='aboard'&&oth.end===e).indexOf(r)>0?1:0);
 x=pin.x+(other.x-pin.x)*n;y=pin.y+(other.y-pin.y)*n-actorScale*2;
 }
 if(anim&&!opts.reducedMotion){const old=anim.from.riders.find(q=>q.id===r.id),now=state.riders.find(q=>q.id===r.id);
 if(old?.status==='waiting'&&now?.status==='aboard'&&raw>.70){const v=xy(...r.from),q=pts[now.end],other=pts[1-now.end],f=clamp((raw-.70)/.30,0,1);x=lerp(v.x-s*.18,q.x+(other.x-q.x)*.14,f);y=lerp(v.y-s*.025,q.y+(other.y-q.y)*.14-actorScale*2,f);walk=true}
 if(old?.status==='aboard'&&now?.status==='done'&&raw>.67){const q=pts[old.end],other=pts[1-old.end],v=xy(...now.to),f=clamp((raw-.67)/.33,0,1);x=lerp(q.x+(other.x-q.x)*.11,v.x+s*.19,f);y=lerp(q.y+(other.y-q.y)*.11,v.y-s*.08,f);walk=true}
 }
 crew.push({x,y,sym,walk})
 }
 crew.sort((a,b)=>a.y-b.y);for(const q of crew)courier(c,q.x,q.y,actorScale,q.sym,tm,q.walk,opts.character||0,1);
 // A ring of brass filings only on lock, ticket-shaped sparkle on each successful delivery.
 if(anim&&raw>.70&&!opts.reducedMotion){const f=(raw-.70)/.30,pt=pts[anim.move.end];c.globalAlpha=(1-f)*.85;for(let j=0;j<9;j++){let a=j*TAU/9+.31;line(c,pt.x+Math.cos(a)*s*(.10+f*.08),pt.y+Math.sin(a)*s*(.07+f*.05),pt.x+Math.cos(a)*s*(.12+f*.14),pt.y+Math.sin(a)*s*(.085+f*.10),'#ffdf90',.9+1.2*(1-f))}c.globalAlpha=1}
 if(deliveryStart>=0&&!opts.reducedMotion){const f=(t-deliveryStart)/1150;if(f>=0&&f<1){for(const pt of deliveryPoints){c.globalAlpha=(1-f)*.80;for(let j=0;j<8;j++){const a=j*TAU/8,xx=pt.x+Math.cos(a)*s*(.09+.25*f),yy=pt.y+Math.sin(a)*s*(.05+.19*f)-s*.19*f;ticketMark(c,xx,yy,Math.max(1.3,s*.032*(1-.5*f)),pt.symbol,ticket[pt.symbol%6])}}c.globalAlpha=1}}
 if(state.won&&!opts.reducedMotion&&victoryStart>=0){const f=clamp((t-victoryStart)/1300,0,1);if(f>0&&f<1){for(let j=0;j<28;j++){const vx=((j*.618033)%1-.5)*W*.72,yy=H*(.28+((j*.3467)%1)*.31)+H*(f*f*.27-f*.46),xx=W*.5+vx*(.6+f);c.save();c.globalAlpha=Math.sin(f*PI)*.92;c.translate(xx,yy);c.rotate(j+f*4);rect(c,-1.2,-2.6,2.4,5.2,[p[8],ticket[0],'#f4da93','#c5fbea'][j%4]);c.restore()}}}
 c.globalAlpha=1;
 }
 function hitTest(clientX,clientY){if(!layout||!lastMoves.length)return null;
 const b=canvas.getBoundingClientRect();if(!b.width||!b.height)return null;
 const x=(clientX-b.left)*W/b.width,y=(clientY-b.top)*H/b.height;if(x<0||y<0||x>W||y>H)return null;
 let best=null,dd=Infinity;const reach=Math.max(Math.min(23,layout.s*.48),layout.s*.425);
 for(const m of lastMoves){const q=layout.xy(...m.target),dist=Math.hypot(x-q.x,(y-q.y)/.9);if(dist<dd&&dist<=reach){dd=dist;best=m}}if(best)return best;for(const b of lastSignBoxes)if(Math.abs(x-b.x)<=b.w&&Math.abs(y-b.y)<=b.h)return b.m;return null
 }
 return {resize,draw,hitTest,destroy(){cached=null;layout=null;cacheLevel=null;lastMoves=[]}}
}
