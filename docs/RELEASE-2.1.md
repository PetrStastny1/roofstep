# Roofstep 2.1 — player-feedback patch
Baseline: GitHub Pages 2.0, merge commit `5820222dbc4a8b8bedbc3449be6bc56b69845188`. Original files and prior release remain in Git history.

Requested fixes: day-sky sun glow; earlier strategic decisions in Sunpier; uninterrupted visible win celebration; plain bilingual player-facing language; larger late-world roof-rule markings in portrait. The core game rules and four modes remain intact.

## Save compatibility
The same `roofstep.dispatch.v3` key, stable route IDs, stars, unlocks and cosmetics are retained. The save now records revision 21. For substantially changed routes, 2.0 move counts are preserved as previous-route records, not compared against the new optimum. In-progress journals on changed boards are safely restarted with a notice. Unchanged routes and saved side modes retain their existing layouts and journals. Migration is idempotent and any pending route-specific notice survives a reload until the player opens that route.

## QA scope
This is a focused feedback patch, not a new portal acceptance or human playtest certification. Earlier 2.0 QA documents retain their historical results; the patch's measurements are identified separately.

## Balance: 11 revised Sunpier contracts
Levels 7–9 and 11–18 introduce earlier route planning while retaining the first six and the two-courier rest beat at 10. Level 8 now has three couriers competing for two seats; grabbing the immediately available courier instead of planning incurs five extra swings. Mean optimal path in Sunpier increased by just 1.17 moves (7.22 → 8.39); meaningful forward decisions increased 5.61 → 6.56.

1000 seeded trials per strategy per level, same protocol as 2.0:

| Win within 40 moves | Sunpier 2.0 | Sunpier 2.1 |
|---|---:|---:|
| Uniform random | 42.17% | 34.14% |
| Non-returning random | 69.24% | 57.31% |
| Greedy, no planning | 92.29% | 76.87% |
| Four-ply planner | 100% | 100% |
| Exact solver | 100% | 100% |

Level 8 greedy success 99.2% → 74.9%, random 43.5% → 12.1%. Levels 8–18 greedy 89.65% → 65.81%. Full campaign 108 distinct footprints, 1,347 optimal swings, 28,803 reachable states, zero losing states; all exact witnesses checked, independent oracle agrees. Campaign-wide greedy now 55.12%, random 12.59%, four-ply 97.50%. No claim of human enjoyment. See [summary](v2.1-evidence/sunpier-v21-summary.json), [per-route CSV](v2.1-evidence/sunpier-v21-balance.csv), [optimal solutions](v2.1-evidence/levels-solutions.json). Fixed 717 generated manifests and 717 forced relief fallback manifests are byte-identical across versions; 365 Daily and 320 Endless examples independently solved/replayed.

## Renderer and result
- Sun gradient now transitions from its own RGB to zero alpha. Six districts independently verified in Chromium. Renderer audit: 367 correct fades, zero incorrect; 848 rendered states, 2,496 roof-center and 3,870 sign hit checks, no wrong target. 3,535 geometry configurations, no sign overlap/clipping. Rule plate width at tiny 320 portrait: 24 CSS px, formerly about 15.04px at 360 portrait. Three late routes explicitly completed by touches on the enlarged signs; inactive signs don't redirect moves.
- Real-time receipt delay after landing approximately 1.35 s. Eight viewport/language tests measured 1,335.7–1,386.4 ms. Explicit See results and Next skip the celebration. The board remains unobscured, with a docked receipt alongside landscape or below portrait. Explicit fresh pointer gestures prevent a final-action release from starting the next route.
- Clear English/Czech labels, e.g. Delivered!, All couriers home!, No hints used; previous-route records separated from current records. Saved 2.0 progress and notice across reload tested in an actual Web build.
- These tests use desktop Chromium 158, including mobile emulation, not real iOS or Android hardware. Previous commercial portal acceptance limitations still apply.

## Integration gate
45/45 unit tests; all seven isolated build manifests independently verified and each game archive extracted and byte-checked. Full real Chromium pointer traversal of the integrated patch candidate without hints completed 108/108, 1,347 swings, 324 stars, zero runtime errors and no external requests (accelerated animation frames, separate real-time timing tests above). The final standalone build additionally incorporates the final reward-visibility guard and marker timing refinement; the final build's specific affected behavior is separately tested by independent browser checks. Final standalone SHA-256: `4aea8e67895ca0b7c49f614921745a92f4d9cb447e4a518143b9be53cf4e9941`. Build output at `docs/index.html` is byte-identical.

Final offline file: eight actual Chromium viewport/locale checks, 1.329–1.461 s celebration, no overlap or unintended input, no JS/network errors. Final extracted platform builds: 11/11 browser scenarios using mocked or unavailable SDKs; no actual portal ads/approval. Independent assisted Sunpier run: 18/18 routes, 151 swings, 36 stars, no errors. One previously existing Poki-only edge case remains open before portal submission: replaying a completed route while another campaign route is in progress may request an ad before opening the map. This cannot affect the SDK-free GitHub Pages build. No portal submission performed.
