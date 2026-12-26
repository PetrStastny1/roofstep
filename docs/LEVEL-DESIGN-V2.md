# The Roofstep 2.0 dispatch atlas

**108 static, solver-certified contracts: six districts of 18.** The player chooses a landing roof, not a spin direction. The other end remains pinned. Both ends retain their checkerboard parity, so each courier stays with the same moving end until it reaches the matching destination. Turning around the same fixed pin twice is legal where the footprint admits it. Two occupied seats do not prevent dropping a rider and boarding another at the same stop.

## Learning arc and payoffs

| District | First contract / final landmark | Intended decision | Mean optimum |
|---|---|---|---:|
| Sunpier | First Light / Breakwater Beacon | One tap first; level 3 presents four landing choices with different remaining distances. Choose an end deliberately, then share transport. | 7.22 |
| Old Town | Market Morning / Guild Bells | The entry now puts three jobs through two seats; different market routes put the delivery order, waitlist and return pickup under pressure. | 11.33 |
| Iron Foundry | The First Shutter / Great Furnace | Earn the quota or obtain a permanent key, sometimes both; do not approach a closed roof from a useless pin. | 12.22 |
| Shipyards | Read the Vane / Launch Crane | The arrow is the required direction of arrival from the fixed pivot. Combine two approach lanes and prerequisite deliveries/keys. | 13.06 |
| Alpine Line | Tick, Tock / Summit Signal | Clocked roofs use **move parity**, not real time. Reversible signal plates flip channel T on landing. A bright gate needs T on; its complement needs T off. Undo reverses the landing, including its effect. | 13.94 |
| Skyworks | The Spark Key / Dawn Observatory | Combine permanent A→B circuits, direction, time and transfer order. The 21-swing finale uses the old skyline and its four couriers, but both quota and vane now measurably constrain the route. | 15.89 |

The six district entrances deliberately reduce pressure to teach a rule before layering it with earlier rules. The 40-turn simulation budget intentionally gives early lessons considerable slack; it is **not** the three-star threshold. Neither a low random completion probability nor a long optimum by itself demonstrates an enjoyable puzzle.

## How the atlas was made

- Every new charter has a named, bilingual service problem, an explicit fixed footprint, ticket count, fitting arrangement and target arc in `tools/levels-v2-briefs.mjs`. A reproducible offline design search selects eligible stops and a documented witness. The production campaign does **not** create levels from random seeds.
- We checked full bridge mobility, not just orthogonal roof adjacency. Forty-nine early footprints were adjusted after finding inaccessible spurs, corridors too narrow to pivot through, or equivalent outlines. The geometry review records the changes. The final 108 roofprints are distinct even after any translation, rotation or reflection. The canonical graph audit also includes fittings and courier assignments.
- Twelve v1 contracts preserve original geometry, fares and fittings; 96 are new or materially reworked. Three other familiar footprints (Bellflower Court, Market Morning and the finale) received new contracts. The original source and untouched v1 reference still exist separately. Every one of the original 60 stable route IDs has exactly one monotonically ordered successor, including those with changed layouts. Migration must not replay old paths blindly.
- A twelve-contract playable slice was inspected **before** the full campaign pass. Its earlier sample is intentionally retained as milestone evidence. Full reverse analysis of the first draft found eight routes with reachable traps (including nonzero legal choices), and seven inert rule groups. These were reauthored, then the small Bellflower/market contracts were independently flagged for trivial random success and refitted with competing jobs. No changes were justified solely by length or par.
- The final exact graph check requires every reachable campaign state to lead to a win, **not** merely have a legal move. On 103/108 optimal witnesses both seats are used simultaneously. All 72 fitted routes measurably deny a real alternative; removing the fittings shortens the optimum on 66. A rule can be strategically relevant while leaving the best route the same.
- There is a per-route entry in `evidence/levels-solutions.json` with stable ID, problem, exact par and optimal landing coordinates, and a blank human sign-off sheet in `evidence/levels-manual-balance.csv`. No human ratings, retention measurements, or claims of portal approval are inferred.

## Daily and Endless

`generateLevel('daily', utcYYYYMMDD)` uses the caller's UTC calendar day. Players on the same board revision and seed obtain the same solved challenge; no network or device clock timezone is involved in generation. Endless uses an immutable shift seed and leg number. Courtyard shapes and tickets are composed deterministically; a bounded solver verifies every accepted candidate. If the attempt budget is exhausted the builder uses an isomorphic certified fallback; a new optional landing is retained only with a fresh optimal proof. Checkpoints include the version/seed. Symmetry is permitted for fallback-generated side modes and is not counted toward the campaign.

The final audit independently regenerated and replayed all 365 days of 2026 and 8 × 40 Endless legs. These yielded 365 and 320 distinct manifests, respectively. Late Endless legs averaged 16.13 optimal swings vs 1.67 for the first three. Its challenge rises in bands and is then sustained, rather than producing unbounded map sizes on mobile. Year-end and European clock-change boundaries were sampled with separate UTC dates. See `evidence/levels-mode-audit.json` for raw values and local CPU timings; these are not physical-phone latency results.

## Reproduce

From the source root, using Node 20+:

~~~sh
node tools/levels-v2-build.mjs --slice   # current representative data (do not overwrite historical slice evidence if comparing versions)
node tools/levels-v2-build.mjs           # rebuild deterministic src/atlas-v2.mjs + solution list
node tools/levels-v2-audit.mjs            # campaign proofs plus 365 + 320 deterministic side routes
ROOFSTEP_ATLAS_AUDIT=1 node --test tests/levels.test.mjs
node tools/difficulty.mjs --baseline
node tools/difficulty.mjs
~~~

Daily/Endless are bounded procedural families. A 365-day and 320-leg sample is not a proof over all possible seeds; every accepted runtime board nevertheless contains a validated win. For assist/undo semantics, actual browser input replays, other platforms and commercial limits, see the current QA reports.
