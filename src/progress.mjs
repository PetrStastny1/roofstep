// Versioned save model. v2 remains untouched when migrating to v3.
export const SAVE_KEY='roofstep.dispatch.v3';
export const LEGACY_KEY='roofstep.dispatch.v2';
export const THEME_STARS=[0,3,12,30,65,112,175,240];
export const CREW_ROUTES=[0,2,7,18,36,54,72,90];
export const utcDate=()=>new Date().toISOString().slice(0,10);
export const integer=(v,lo,hi,d=lo)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi?v:d;
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
export const emptyProgress=()=>({stars:{},best:{},legacyBest:{},previousV2Best:{},previousV2AssistedBest:{},previousV2ChallengeBest:{},previousV2ChallengeAssistedBest:{},assistedBest:{},challengeStars:{},challengeBest:{},challengeAssistedBest:{},dailyBest:{},dailyAssistedBest:{},endlessBest:0,endlessHighScore:0,endlessAssistedHighScore:0,totalDelivered:0,unlocked:0,challengeUnlocked:0,legacyFloor:0,unlockedThemes:[0],unlockedCharacters:[0],achievements:[]});
export const settingsDefaults=(reducedMotion=false)=>({music:true,sfx:true,musicVolume:70,sfxVolume:80,reducedMotion,theme:0,character:0,tutorialSkipped:false,signalFoil:true});
export function updateRewards(p,campaign){
 const total=Object.values(p.stars).reduce((a,b)=>a+b,0),wins=Object.keys(p.stars).length;
 p.unlockedThemes=[...new Set([0,...p.unlockedThemes,...THEME_STARS.flatMap((t,i)=>total>=t?[i]:[])])].sort((a,b)=>a-b);
 p.unlockedCharacters=[...new Set([0,...p.unlockedCharacters,...CREW_ROUTES.flatMap((t,i)=>wins>=t?[i]:[])])].sort((a,b)=>a-b);
 let u=0;while(u<campaign.length-1&&p.stars[campaign[u].id])u++;
 p.unlocked=Math.min(campaign.length-1,Math.max(u,p.legacyFloor||0,p.unlocked||0));
 // If the player has been granted legacy routes, advance along that unlocked frontier too.
 while(p.unlocked<campaign.length-1&&p.stars[campaign[p.unlocked].id])p.unlocked++;
 let c=Math.min(campaign.length-1,Math.max(p.unlocked,p.challengeUnlocked||0));while(c<campaign.length-1&&p.challengeStars[campaign[c].id])c++;p.challengeUnlocked=c;
 return p;
}
export function decodeSave(raw,campaign,legacyRouteIds,defaults){
 const out={progress:emptyProgress(),settings:{...defaults},slots:{},lang:null,migrated:false,migrationNotice:false,nextPreview:null,valid:false};
 if(!raw)return out;
 try{
 const x=typeof raw==='string'?JSON.parse(raw):raw;if(x.v!==2&&x.v!==3)return out;
 out.valid=true;out.migrated=x.v===2;const p=obj(x.p),s=obj(x.s),q=out.progress;
 out.lang=x.lang==='cs'?'cs':x.lang==='en'?'en':null;
 for(const field of ['music','sfx','reducedMotion','tutorialSkipped','signalFoil'])if(typeof s[field]==='boolean')out.settings[field]=s[field];
 for(const field of ['musicVolume','sfxVolume'])out.settings[field]=integer(s[field],0,100,defaults[field]);
 for(const field of ['theme','character'])out.settings[field]=integer(s[field],0,7,0);
 const ids=new Map(campaign.map((l,i)=>[l.id,i]));
 const fromLegacy=id=>{const m=/^route-(\d+)$/.exec(id);return m?legacyRouteIds[Number(m[1])-1]??id:id;};
 const mapId=id=>out.migrated?fromLegacy(id):id;
 for(const field of ['stars','challengeStars','best','legacyBest','assistedBest','challengeBest','challengeAssistedBest','previousV2Best','previousV2AssistedBest','previousV2ChallengeBest','previousV2ChallengeAssistedBest']){
  const star=field.endsWith('tars'),destination=out.migrated&&field==='best'?'legacyBest':field;for(const [id,v] of Object.entries(obj(p[field]))){const key=mapId(id);if(!ids.has(key))continue;const n=integer(v,1,star?3:1e6,0);if(n)q[destination][key]=star?Math.max(q[destination][key]||0,n):Math.min(q[destination][key]??Infinity,n);}
 }
 // 2.1 rebalances some existing route IDs. Retain earned stars/unlocks,
 // but do not compare a move record on the previous board with the new par.
 const revision21=x.v===3&&(!(Number.isInteger(x.revision))||x.revision<21);
 if(revision21)for(const level of campaign)if(level.revisedIn21)for(const [field,archive] of [['best','previousV2Best'],['assistedBest','previousV2AssistedBest'],['challengeBest','previousV2ChallengeBest'],['challengeAssistedBest','previousV2ChallengeAssistedBest']]){
  if(q[field][level.id]){q[archive][level.id]=Math.min(q[archive][level.id]??Infinity,q[field][level.id]);delete q[field][level.id];}
 }
 for(const field of ['dailyBest','dailyAssistedBest'])for(const [k,v] of Object.entries(obj(p[field])))if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&integer(v,1,1e6,0))q[field][k]=v;
 for(const field of ['endlessBest','endlessHighScore','endlessAssistedHighScore','totalDelivered'])q[field]=integer(p[field],0,1e9,0);
 for(const field of ['unlockedThemes','unlockedCharacters'])q[field]=[...new Set([0,...(Array.isArray(p[field])?p[field].filter(v=>Number.isInteger(v)&&v>=0&&v<8):[])])];
 q.achievements=[...new Set((Array.isArray(p.achievements)?p.achievements:[]).filter(k=>typeof k==='string'&&k.length<48))];
 if(out.migrated){
  const old=integer(p.unlocked,0,Math.max(0,legacyRouteIds.length-1));q.legacyFloor=Math.max(0,ids.get(legacyRouteIds[old])??0);
  // Preserve all v1 unlocks, although v2 reward thresholds changed.
  const total=Object.values(q.stars).reduce((a,b)=>a+b,0),wins=Object.keys(q.stars).length;
  q.unlockedThemes.push(...[0,10,40,90].flatMap((t,i)=>total>=t?[i]:[]));q.unlockedCharacters.push(...[0,5,20,45].flatMap((t,i)=>wins>=t?[i]:[]));
  if(q.achievements.includes('master')){q.achievements=q.achievements.filter(k=>k!=='master');q.achievements.push('legacy-master');}
 }else{q.legacyFloor=integer(p.legacyFloor,0,campaign.length-1,0);q.unlocked=integer(p.unlocked,0,campaign.length-1,0);q.challengeUnlocked=integer(p.challengeUnlocked,0,campaign.length-1,0);}
 updateRewards(q,campaign);
 for(const field of ['theme','character'])if(!(field==='theme'?q.unlockedThemes:q.unlockedCharacters).includes(out.settings[field]))out.settings[field]=0;
 out.nextPreview=integer(x.nextPreview,0,7,null);
 for(const name of ['campaign','replay','challenge','daily','endless']){
  const v=obj(x.slots?.[name]);if(!Number.isInteger(v.index)||v.index<0||v.index>1e6||typeof v.seed!=='string'||v.seed.length>128||!Array.isArray(v.path)||v.path.length>5000)continue;
  let index=v.index, path=v.path.filter(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isSafeInteger));
  if(path.length!==v.path.length)path=[];
  if(name==='campaign'||name==='replay'||name==='challenge'){
   if(out.migrated){index=ids.get(legacyRouteIds[v.index])??0;if(!v.done){path=[];out.migrationNotice=true;}}
   else if(v.levelId&&ids.has(v.levelId))index=ids.get(v.levelId);
   if(index>=campaign.length)continue;
  }else if(out.migrated){path=[];if(!v.done)out.migrationNotice=true;}
  const revised=revision21&&['campaign','replay','challenge'].includes(name)&&campaign[index]?.revisedIn21&&!v.done;
  if(revised){path=[];out.migrationNotice=true;}
  out.slots[name]={index,levelId:campaign[index]?.id,seed:v.seed,path,routeUpdated:!!(revised||v.routeUpdated),done:v.done===true,assisted:!revised&&v.assisted===true,runAssisted:v.runAssisted===true,startRunAssisted:v.startRunAssisted===true,spent:revised?0:integer(v.spent,0,1e6,path.length),skin:integer(v.skin,0,7,null),energy:integer(v.energy,0,100,22),startEnergy:integer(v.startEnergy,0,100,22),score:integer(v.score,0,1e9,0),startScore:integer(v.startScore,0,1e9,0),failed:!revised&&v.failed===true};
 }
 }catch{return {...out,valid:false,progress:emptyProgress(),settings:{...defaults},slots:{}};}
 return out;
}
export function ratingFor(moves,par,assisted){return Math.min(assisted?2:3,moves<=par?3:moves<=par+Math.max(2,Math.ceil(par*.35))?2:1);}
export const challengeBudget=par=>par+Math.max(2,Math.ceil(par*.30));
export const endlessStartEnergy=22;
export function scoreEndless({moves,par,delivered,energy}){return delivered*100+Math.max(0,par*2-moves)*12+Math.max(0,energy)*3;}
