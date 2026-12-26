import test from 'node:test';import assert from 'node:assert/strict';
import {decodeSave,settingsDefaults,emptyProgress,updateRewards,ratingFor,challengeBudget} from '../src/progress.mjs';
const campaign=Array.from({length:108},(_,i)=>({id:'new-'+i}))
const mapping=Array.from({length:60},(_,i)=>'new-'+(Math.floor(i/10)*18+i%10));
const d=settingsDefaults();
test('original v2 progress, bests, cosmetics and current route are retained with rewritten journal restarted safely',()=>{let p=decodeSave(JSON.stringify({v:2,lang:'cs',p:{stars:{'route-01':3,'route-11':2},best:{'route-01':1,'route-11':5},unlocked:11,unlockedThemes:[0,1],unlockedCharacters:[0,2]},s:{theme:1,character:2},slots:{campaign:{index:11,seed:'',path:[[0,1,2]],done:false}}}),campaign,mapping,d);assert.equal(p.progress.stars['new-0'],3);assert.equal(p.progress.stars['new-18'],2);assert.equal(p.progress.legacyBest['new-18'],5);assert.equal(p.slots.campaign.index,19);assert.deepEqual(p.slots.campaign.path,[]);assert.equal(p.migrationNotice,true);assert.ok(p.progress.unlocked>=19);assert.equal(p.settings.theme,1);assert.equal(p.settings.character,2)});
test('v3 migration idempotent and assisted slots sticky',()=>{let p=decodeSave({v:3,p:{stars:{'new-0':3},best:{'new-0':1},assistedBest:{'new-1':2}},s:{musicVolume:15},slots:{campaign:{index:1,levelId:'new-1',seed:'',path:[[1,0,2]],assisted:true,spent:4}}},campaign,mapping,d);let r=decodeSave({v:3,p:p.progress,s:p.settings,slots:p.slots,lang:p.lang},campaign,mapping,d);assert.deepEqual(r.progress,p.progress);assert.deepEqual(r.slots,p.slots);assert.equal(r.slots.campaign.assisted,true);assert.equal(r.settings.musicVolume,15)});
test('malformed saves load safe defaults',()=>{for(const bad of ['{broken',JSON.stringify({v:9}),null])assert.equal(decodeSave(bad,campaign,mapping,d).valid,false);assert.equal(decodeSave({v:3,p:{stars:{'new-0':99},unlocked:1e9}},campaign,mapping,d).progress.unlocked,0)});
test('rating cap and challenge budget',()=>{assert.equal(ratingFor(4,4,false),3);assert.equal(ratingFor(4,4,true),2);assert.equal(ratingFor(100,4,true),1);assert.equal(challengeBudget(4),6)});

test('legacy completion remains a legacy achievement, not a new city completion',()=>{const p=decodeSave({v:2,p:{stars:Object.fromEntries(Array.from({length:60},(_,i)=>['route-'+String(i+1).padStart(2,'0'),3])),achievements:['master','perfect'],unlocked:59}},campaign,mapping,d);assert.equal(Object.keys(p.progress.stars).length,60);assert.ok(p.progress.achievements.includes('legacy-master'));assert.ok(!p.progress.achievements.includes('master'));assert.ok(p.progress.unlocked>=mapping.indexOf(mapping[59]));});

test('2.1 revised routes retain stars and archive each old move record, safely restart only changed slots',()=>{
 const routes=campaign.map((l,i)=>({...l,revisedIn21:i===7}));
 const previous={v:3,p:{stars:{'new-7':3,'new-8':2},best:{'new-7':4,'new-8':5},assistedBest:{'new-7':6},challengeBest:{'new-7':7},challengeAssistedBest:{'new-7':8},unlocked:9},slots:{campaign:{index:7,levelId:'new-7',seed:'',path:[[1,0,2]],assisted:true,spent:3},replay:{index:8,levelId:'new-8',seed:'',path:[[1,1,2]],assisted:true,spent:1}}};
 const upgraded=decodeSave(previous,routes,mapping,d),p=upgraded.progress;
 assert.equal(p.stars['new-7'],3);assert.equal(p.unlocked,9);
 assert.equal(p.best['new-7'],undefined);assert.equal(p.best['new-8'],5);
 assert.equal(p.previousV2Best['new-7'],4);assert.equal(p.previousV2AssistedBest['new-7'],6);assert.equal(p.previousV2ChallengeBest['new-7'],7);assert.equal(p.previousV2ChallengeAssistedBest['new-7'],8);
 assert.deepEqual(upgraded.slots.campaign.path,[]);assert.equal(upgraded.slots.campaign.spent,0);assert.equal(upgraded.slots.campaign.assisted,false);assert.equal(upgraded.slots.campaign.routeUpdated,true);
 assert.equal(upgraded.migrationNotice,true);assert.deepEqual(upgraded.slots.replay.path,[[1,1,2]]);assert.equal(upgraded.slots.replay.assisted,true);
 p.best['new-7']=11;
 const again=decodeSave({v:3,revision:21,p,slots:upgraded.slots},routes,mapping,d);
 assert.deepEqual(again.progress,p);assert.equal(again.migrationNotice,false);assert.equal(again.slots.campaign.routeUpdated,true);
});
