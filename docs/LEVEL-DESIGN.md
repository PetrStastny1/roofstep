# Roofstep | Dispatch atlas & level design

## What the player learns

A glowing socket is a legal **landing**, not a second pivot that the player must select. Tap the landing; the opposite brass pin stays anchored and the free end swings a quarter-turn. A courier boards automatically at a matching pickup and stays with the same end. Bring that end to the matching stamp to deliver. Each swing changes which axis the bridge lies on. Undo is intended as a planning tool, not a penalty.

The first stop deliberately offers one landing, one rider already aboard, one matching destination and one swing. Level 2 asks the player to chain two swings without first learning a gearbox, timer or resource meter. Level 3 introduces a choice of roofs. Level 5 takes two passengers at once; later manifests with three or four fares turn the two-seat limit into a routing problem. This is a deterministic positional puzzle: nothing moves away while someone studies a board. Exact pars reward mastery, not reaction time.

**Core validation vs. subjective fun:** the opening route passed a separate rule-oracle check and needs exactly one legal input. The campaign was developed against reachability/choice/difficulty checks, not a claim about enjoyment. No independent *human* playtest, measured enjoyment, conversion, retention or revenue study has been performed.

## Six service districts

| Dispatch block | What changes | Optimal turns by route |
|---|---|---|
| 01–10 Lamplight Row | From a single elbow to a chain of transfers. Small silhouettes keep all initial outcomes readable; routes 5–10 introduce two simultaneous seats. | 1, 2, 3, 3, 3, 4, 5, 5, 6, 7 |
| 11–20 Copper Market | A passenger can be waiting away from the bridge. Crossing itineraries, a third fare and longer returns ask which end to send first. | 5, 6, 6, 7, 7, 7, 8, 8, 9, 10 |
| 21–30 Foundry Locks | A shutter marked 1 or 2 requires that many completed deliveries; a nearby stamp need not be the best first stop. | 5, 6, 7, 7, 8, 8, 9, 9, 10, 10 |
| 31–40 Windward Docks | A one-way socket only accepts the end from the indicated pivot direction. Some docks introduce a second vane or return the delivery shutter. | 5, 6, 7, 8, 8, 9, 9, 10, 9, 11 |
| 41–50 Clockglass Arcade | Mechanical shutters alternate on *turn count*, never wall time. Timing a route can mean approaching the same roof from a different axis. Combinations add cargo and arrows. | 5, 6, 7, 8, 8, 9, 10, 10, 11, 12 |
| 51–60 Aurora Works | Switches latch open permanently (undo restores the earlier position). The last two routes enforce a two-stage A→B chain. The finale combines four riders, a counter shutter, one-way dock, alternating shutter, and two switches. | 6, 7, 8, 9, 9, 10, 11, 14, 16, 19 |

District introductions step *down* in raw turns so the player can read a new rule before meeting a harder combination. Within each district the ramp includes breathing space, not a promise of +1 on every route.

## Construction and validation

The shipped campaign is a static authored atlas, not sixty random calls at startup. Each route has a hand-specified roofprint, theme, two localized titles and a target puzzle length. During authoring, compatible ticket layouts and fittings were explored and scored against that intent, matched to a shortest route, then frozen as a single manifest. Grid parity matters: a swinging end moves diagonally on the checkerboard and never changes color. A ticket pickup and dropoff are always the same parity. The player need not do that arithmetic.

The shipping module stores a roofprint, a starting domino, manifests, fittings, exact par and a compact *sequence of target roofs* for each atlas entry. It expands each witness to explicit end/pivot/target moves. Validation replays the sequence through the real immutable rules and separately runs full breadth-first search, not just the authoring witness. No precomputed search or assumption is needed to certify a new procedural board.

Final-design audit:

- 60 distinct English/Czech manifests, 60 distinct silhouettes **even after translation, rotation or reflection**.
- 60/60 certified optimal, 1–19 swings. The 60 BFS searches together visited 2,384 states. The maximum in one search was 208 (route 59).
- 56/60 best solutions transport two riders simultaneously. The other four are the single-passenger opening tutorial.
- Every fitted anchor is entered in its route's certificate. In **all 40** advanced charts, at least one swing would become available if fittings were removed; in **39/40**, removing the fittings actually shortens the shortest solution. Route 39 blocks alternate approaches without increasing its optimal length.
- No two pickup or destination stations share the same cell within a campaign manifest. Later stages may intentionally place a destination on a roof with an entry mechanism.

## Procedural dispatch

`generateLevel('daily', utcDay, 0)` returns identical geometry, tickets, fittings, optimum and solution on a given YYYY-MM-DD across devices. A seed is local input; no backend stores a leaderboard. Endless records its run seed and leg index; replaying the leg is deterministic as well.

The generator lays adjoining two-by-two courtyards, chooses a starting domino, then independently places distinct parity-compatible ticket pairs and rule fittings. A bounded BFS tests actual rules and pricing before acceptance. Up to eight candidate manifests are compared to an intended challenge band. No invalid puzzle is issued when search fails. The relief fallback applies a seed-specific rotation/reflection to a certified chart (including direction arrows) and can annex a neighboring socket. It re-solves the expanded chart; if the search budget does not prove that new optimum, the annex is discarded. The original reflected chart retains its exact optimum. Seeded puzzles are not claimed to be globally unique: small first-shift layouts can recur.

Endless increases board size, cargo, mechanic complexity and target route length over six bands, one new band per three legs. Four fares and mixed fittings are the high end. After the introductory tour, the artwork cycles through all six districts while the high-complexity rules are remixed. The ramp is a banded average, not infinitely expanding boards or strict monotonic per-leg length.

## Reproduce the checks

From the source root, using Node 20+:

```sh
node --test tests/levels.test.mjs
ROOFSTEP_ATLAS_AUDIT=1 node --test tests/levels.test.mjs
```

The first command checks the full atlas and 160 generated puzzles, including deep equality on repeat generation, legality of every witness step, capacity ≤ 2, win condition and exact optimum from a fresh search. The extended command additionally checks 384 manifests: 192 UTC days starting on 2026-01-01, plus six 32-leg Endless shifts using `audit-0` to `audit-5`.

**Measured extended sample:** 384/384 generated from new courtyards (0 relief fallbacks); 192 distinct daily manifests and 191 distinct manifests in 192 Endless legs. Mean optimal turns in the six Endless bands: **1.89, 5.06, 7.22, 10.06, 11.28, 14.75**. A Node 24.24 run under concurrent development load measured median 1.24 ms, 95th percentile 17.94 ms, maximum 32.96 ms to generate a sampled manifest. These are local CPU generation times, **not** mobile render FPS, and naturally vary by run.
