// Original sound palette: felt hammers, bowed brass, ratchet teeth and quiet rooftop air.
// No samples or remote audio. Score lengths are in eighth notes at 76 bpm.
const phrases=[
 {bass:45,keys:[57,61,64,71],line:[[1,76],[5,71],[10,73]]},
 {bass:50,keys:[57,62,66,69],line:[[3,69],[9,73],[14,66]]},
 {bass:47,keys:[59,62,66,69],line:[[2,74],[7,69],[12,71]]},
 {bass:52,keys:[56,59,64,66],line:[[4,68],[10,71]]},
 {bass:42,keys:[57,61,66,68],line:[[0,73],[6,68],[13,69]]},
 {bass:50,keys:[54,57,62,64],line:[[2,66],[8,69],[12,76]]},
 {bass:47,keys:[54,59,62,69],line:[[1,74],[6,71],[11,66]]},
 {bass:52,keys:[56,59,62,69],line:[[2,68],[9,64]]}
];
const hz=n=>440*2**((n-69)/12);
export function createAudio(){
 let ctx,master,mus,fx,buf,clock,next=0,tick=0,enabledM=true,enabledF=true,paused=false,musicVolume=.70,sfxVolume=.80;
 // A silent, paused or OS-interrupted game must not spin an audio scheduler.
 function timer(){const run=!!ctx&&!paused&&ctx.state==='running'&&(enabledM&&musicVolume>0||enabledF&&sfxVolume>0);if(run&&!clock)clock=setInterval(score,95);else if(!run&&clock){clearInterval(clock);clock=0;}}
 function tone(bus,t,f,len,vol,kind='sine',end=f,attack=.011){
  if(!ctx||len<=attack)return;
  const o=ctx.createOscillator(),g=ctx.createGain();o.type=kind;o.frequency.setValueAtTime(f,t);if(f!==end)o.frequency.exponentialRampToValueAtTime(Math.max(8,end),t+len);
  g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(Math.max(.00002,vol),t+attack);g.gain.exponentialRampToValueAtTime(.00001,t+len);
  o.connect(g);g.connect(bus);o.start(t);o.stop(t+len+.01);o.onended=()=>{o.disconnect();g.disconnect()};
 }
 function air(bus,t,len,vol,fp,q=.65,attack=.004){
  const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();n.buffer=buf;n.loop=true;f.type='bandpass';f.frequency.value=fp;f.Q.value=q;
  g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.00001,t+len);
  n.connect(f);f.connect(g);g.connect(bus);n.start(t,(t*.137)%1);n.stop(t+len+.01);n.onended=()=>{n.disconnect();f.disconnect();g.disconnect()};
 }
 function bell(bus,t,n,len,vol){const f=hz(n);tone(bus,t,f,len,vol);tone(bus,t+.005,f*2.013,len*.47,vol*.18);tone(bus,t+.01,f*3.98,len*.19,vol*.08)}
 const step=60/76/2;
 function score(){
  if(!ctx||ctx.state!=='running'||paused)return;
  if(next<ctx.currentTime-.05)next=ctx.currentTime+.035;
  while(next<ctx.currentTime+.23){
   const sub=tick%16, p=phrases[(tick>>4)%phrases.length],t=next;
   if(enabledM&&musicVolume>0){
    if(sub===0){tone(mus,t,hz(p.bass),2.65,.095,'sine',hz(p.bass),.18);p.keys.forEach((v,i)=>tone(mus,t+i*.045,hz(v),3.7,.019,'sine',hz(v),.32))}
    if(sub===8){tone(mus,t,hz(p.bass+7),1.35,.043,'sine',hz(p.bass+7),.12)}
    if(sub===3||sub===7||sub===11){const v=p.keys[(sub+((tick>>4)%4))%4];bell(mus,t+.02,v,1.4,.032)}
    const item=p.line.find(a=>a[0]===sub);if(item){bell(mus,t+.013,item[1],1.7,.056);bell(mus,t+.23,item[1],1.1,.009)}
   }
   if(enabledF&&sfxVolume>0&&sub===0&&(tick>>4)%3===1)air(fx,t,2.4,.014,430,.7,.7);
   tick=(tick+1)%(16*phrases.length);next+=step;
  }
 }
 function levelGain(g,val){if(!g||!ctx)return;let t=ctx.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(val,t,.017)}
 function mix(){levelGain(mus,enabledM&&!paused?.52*musicVolume:0);levelGain(fx,enabledF&&!paused?.75*sfxVolume:0);timer()}
 function volume(n,old){return Number.isFinite(n)?Math.min(1,Math.max(0,n/100)):old}
 function unlock(){
  if(!ctx){const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)return;
   try{ctx=new AC({latencyHint:'interactive'});master=ctx.createDynamicsCompressor();master.threshold.value=-16;master.ratio.value=5;master.connect(ctx.destination);
    mus=ctx.createGain();fx=ctx.createGain();mus.connect(master);fx.connect(master);
    buf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const s=buf.getChannelData(0);let r=8303;for(let i=0;i<s.length;i++){r=(Math.imul(r,1664525)+1013904223)|0;s[i]=r/2147483648}
    next=ctx.currentTime+.04;ctx.onstatechange=timer;mix();
   }catch{return}
  }
  if(!paused&&ctx.state!=='running')ctx.resume().catch(()=>{});
 }
 function play(name){
  if(!ctx||!enabledF||sfxVolume<=0||paused||ctx.state!=='running')return;const t=ctx.currentTime+.003;
  if(name==='move'){air(fx,t,.21,.18,850);tone(fx,t,98,.19,.075,'triangle',154);[0,.043,.09].forEach((dt,i)=>air(fx,t+dt,.024,.10-i*.014,1850-i*120))}
  else if(name==='lock'){air(fx,t,.046,.33,1800);tone(fx,t,156,.12,.17,'sine',62);tone(fx,t+.016,918,.09,.04,'triangle',658)}
  else if(name==='board'){[0,.095].forEach(dt=>{air(fx,t+dt,.041,.19,620);tone(fx,t+dt,132,.047,.09,'sine',88)});bell(fx,t+.15,74,.24,.055)}
  else if(name==='deliver'){[73,81].forEach((n,i)=>bell(fx,t+i*.095,n,.55,.09))}
  else if(name==='win'){[64,69,76,78,81].forEach((n,i)=>bell(fx,t+[0,.08,.20,.31,.49][i],n,i===4?1.05:.6,.10));tone(fx,t+.48,hz(45),.65,.11)}
  // Short foley signatures: footfall, pin, counterweight and release are audibly distinct.
  else if(name==='alight'){[0,.108].forEach((dt,i)=>{air(fx,t+dt,.052,.14-i*.025,430+i*210);tone(fx,t+dt,108,.061,.084,'sine',59)})}
  else if(name==='key'){air(fx,t,.028,.22,2850);tone(fx,t,1650,.10,.060,'triangle',1130);tone(fx,t+.055,2240,.16,.042,'sine',1840)}
  else if(name==='unseal'){[0,.046,.098,.15].forEach((dt,i)=>air(fx,t+dt,.036,.13-i*.014,1440-i*180));tone(fx,t+.12,124,.20,.16,'triangle',68)}
  else if(name==='stars'){[0,.092,.225].forEach((dt,i)=>{tone(fx,t+dt,750+i*159,.27,.055,'sine');air(fx,t+dt,.023,.058,2830)})}
  else if(name==='reward'){[0,.045,.099,.156].forEach((dt,i)=>air(fx,t+dt,.028,.12,1180+230*i));bell(fx,t+.19,78,.58,.072);tone(fx,t+.21,241,.27,.064)}
  else if(name==='world'||name==='campaign'){const finale=name==='campaign';[0,.11,.26].forEach((dt,i)=>{tone(fx,t+dt,93-i*9,.27,.14,'sine',64-i*5);air(fx,t+dt,.045,.085,750+i*200)});[62,69,76,...(finale?[83,88]:[])].forEach((n,i)=>bell(fx,t+.29+i*.15,n,.85,.065));}
  else if(name==='undo'){tone(fx,t,376,.18,.09,'sine',197);air(fx,t,.13,.09,770)}
  else if(name==='error'){tone(fx,t,111,.10,.10,'triangle',94)}
 }
 return {unlock,setVolume(m,f){musicVolume=volume(m,musicVolume);sfxVolume=volume(f,sfxVolume);mix()},setEnabled(m,f){enabledM=!!m;enabledF=!!f;mix()},play,pause(){paused=true;mix();if(ctx&&ctx.state==='running')ctx.suspend().catch(()=>{})},
 resume(){paused=false;mix();if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{})},destroy(){clearInterval(clock);clock=0;if(ctx){ctx.onstatechange=null;ctx.close().catch(()=>{});}ctx=null}};
}
