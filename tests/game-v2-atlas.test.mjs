// Protective contract for the freeze: no reachable dead positions and no
// rotated/mirrored duplicates. Use the actual runtime engine for graph edges;
// the separate QA oracle independently verifies movement and optimal distance.
import test from 'node:test';import assert from 'node:assert/strict';
import {campaign,campaignMeta} from '../src/levels.mjs';import * as E from '../src/engine.mjs';import {makeGraph,graphFacts} from '../tools/difficulty-graph.mjs';import {contentFacts} from '../tools/difficulty-content.mjs';
test('every frozen campaign geometry and ruleset is distinct, all states can finish, all fittings actually change a legal decision',()=>{
 const geom=new Set(),problems=new Set();assert.equal(campaignMeta.routeCount,campaign.length);for(const l of campaign){const g=makeGraph(l,E,30000),f=graphFacts(g);assert.equal(f.dead,0,l.id+' has losing positions');assert.equal(f.distance,l.par,l.id);const c=contentFacts(l,E,g);assert(!geom.has(c.geometricFingerprint),l.id+' repeats a footprint under symmetry');assert(!problems.has(c.puzzleFingerprint),l.id+' repeats a rule problem under symmetry');geom.add(c.geometricFingerprint);problems.add(c.puzzleFingerprint);for(const [kind,x] of Object.entries(c.mechanicEffects))assert.ok(x.statesWithAlternativeBlocked>0,l.id+' has a decorative '+kind+' rule that never changes a choice');}
});
