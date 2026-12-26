# Roofstep 2.0 — Dispatch design ledger

## What the player does

Choose a landing socket. The opposite brass pin stays planted; the free end swings through a quarter turn, carrying anyone attached to it. Service is automatic: drop at matching stamps before boarding any waiting fare, with two seats across the bridge. Ends keep their identity. Repeated turns around the same fixed pin are legal. This is a route puzzle, not a balance/timing toy: waiting in real time never closes a roof.

**Working player promise:** read a tiny mechanical city, anticipate the moving end, deliver a courier, then find a shorter, cleverer delivery. The visible swing makes a plan tangible. The first delivery is a one-tap example, not a skill test. The next steps contrast moving the left vs right pin and carrying two passengers at once. Later the player trades an apparently convenient pickup against a return path and the cost of opening an interlock. Finishing a route restores a piece of city; stars offer an optional second reason to return. Retention and fun are hypotheses, not a consequence of a passing solver.

| Timescale | Design intent | Fair constraint |
|---|---|---|
| One turn | Select a lit landing, see a matching pin/courier/destination respond. | No action depends on distinguishing colors alone. |
| One route | Complete the manifest; earn a restoration and a visible result. | Rules help and undo are free. Specific move hints limit only the current attempt to two stars. |
| One district | Learn its new routing language, rebuild its landmark and earn equipment/crew. | Mastery is optional; ordinary progression must not need ads or a perfect score. |
| Return visit | Improve an unassisted record; earn the next cosmetic, try a bounded challenge or fresh dispatch. | No streak loss or premium power. |

**Commercial thesis (unvalidated):** one tap and a recognizable yellow mechanism suit short portal sessions; distinct destinations and a meaningful city restoration can make further routes feel worth playing. Risks are visual overload in small portrait frames, introductory routes teaching button-following rather than planning, and a long campaign feeling like busywork. Reduce those by observing new people before expansion/release; do not treat AI evaluation as sales evidence.

## New rule and recovery

Landing on a **rocker** toggles the named circuit. An energized socket can require that circuit on; a complementary socket opens when it is off. Neither changes in real time. A permanent key is different: revisiting it never removes it. Undo restores the previous physical and circuit state. Ordinary 90-degree geometry has at most four possible landings at any instant, so increasing *choice quality* matters more than maximizing a meaningless branching count.

A legal move is not proof of a winning continuation. Production `classifyPosition` distinguishes a found witness (`winning`), a fully exhausted search (`dead`) and a budget/cancellation (`unknown`). Never punish `unknown`. Witnesses are replayed before memoization; the cache is level-specific and cannot leak across boards. In the baseline, the two reported legacy paths were independently reproduced as movable but dead. The tests preserve exact old fixtures instead of relying on the new ordering of world 2.0. The whole original state graph contained 61 losing states, all in levels 36 (2) and 40 (59).

## Measuring the design — not the people

Run from the extracted source root on Node 20+:

```sh
node --test tests/game-v2-engine.test.mjs
node tools/difficulty.mjs --baseline
node tools/difficulty.mjs
node tools/difficulty-report.mjs
```

The versioned files in `tools/difficulty-baseline/` are verbatim copies of the v1 rules and routes at GitHub commit 379f288439c1f09fd77dea02adb8e56910fcd927. They do not execute in the released game. No Internet, npm dependency or saved browser state is needed for these experiments.

- Discover every accessible state, including consecutive moves around the same pin. Keep oriented ends, passenger state, circuit switches and (only if relevant) clock parity. Win nodes terminate. Run a reverse multi-source traversal from *all* wins. Report exact distance-to-go, all losing states, losing states with legal moves and exits from winning territory to a trap. A graph bound throws; no partial graph enters results.
- Run 1,000 seeded plays **per level per stochastic strategy**. A picks uniformly from legal moves. B excludes immediate return to the just-vacated roof when another landing exists. C does B first, prefers delivery, then a new boarding, and breaks remaining ties uniformly. D uses four-ply discounted delivery/pickup/geometric utility and repeated-position penalties; it cannot query the solver, dead-state detector, par or supplied solution. E takes the exact shortest path, so its probabilities are exact, not simulated. The graph's distances are used to *record*, never to steer A–D.
- Report success by 40 and by twice optimum plus 4. Simulate through the larger horizon; terminal positions stop immediately. `meanMovesOnWin` is conditional on completion in that horizon and null if none won; `meanActualMoves` includes failed attempts until horizon or immobility. No solver hints, retries or automatic undos. A trap is an informative failure: a person may undo and keep playing. Three stars for these unassisted simulations mean exactly optimum.
- Compute averages across routes with equal weight. The non-tutorial comparison excludes **only the first three** in both versions, not every easy board. The chooser does not stop at option count: forced share uses reachable nonterminal states, and a *forward decision* on one shortest path excludes the immediate reverse and requires another choice with different remaining shortest cost, passenger state or circuit setting. This is a conservative planning proxy, not a uniquely correct psychological measure. A four-ply planner is a model, not an actual advanced player.
- Content fingerprinting canonicalizes the footprint under rotations, reflections and translations, then canonicalizes the full puzzle with stops, gates, headings, clock parity rules, circuit channel relabeling and starting ends. Rider order is retained because boarding priority can matter. Remove each rule family in turn and check where it actually blocks an alternative or changes the shortest solution. Distinct fingerprints alone do not prove that the *experience* is different; route briefs and human review remain necessary.
- Exact baseline (all 60, per-level equal means): 45.38% A, 76.82% B, 90.02% C, 96.35% D and 100% E within 40 moves. Mean optimum 7.8, legal exits 2.400, forced share 11.23%. The original quoted 45.6%/90% are consistent with this seeded run. See paired final numbers in `evidence/difficulty-comparison.md`.

## Human test: five previously unexposed participants, no coaching

**Status: protocol and blank form, not measured human results.** Nobody has been contacted. No signup, contact details, third-party analytics, screen recording or inferred identity is required. Ask for consent before taking anonymous notes. The tester may leave at any point.

1. Recruit five *new* players separately if the owner chooses. Use a fresh test-kit slot for each. Aim to include a small phone, larger phone, trackpad/mouse and a keyboard-only session. Note actual device class, browser and orientation. Do not mix phone emulation with physical-phone results. Avoid naming the trick, suggesting a pivot, pointing, explaining colors, reading the tutorial aloud or asking for a particular score.
2. Say only: **“Play this as you normally would. You can stop whenever you like.”** Start a timer when the first playable frame appears, not while the page is downloading. Record first intentional input, first delivery, about-to-land predictions and where a second meaningful choice is made. Do not interrupt the first minute. Observe if the player voluntarily continues when the first result is shown.
3. At a natural break after a minute: **“What did you expect to happen on your last move?”** If they used two seats, ask **“What happened to the passengers?”** For confusion ask **“What are you looking for?”**, not a leading hint. If they stop, note time and their reason in their own words. Separate prompted from unprompted actions.
4. Only after the unguided opening, offer optional advanced examples from the 12-route kit. If switching directly to a later district, note the skip; the mechanism was not taught in sequence. Watch whether they can infer a key/rocker’s polarity or forecast an incoming swing; do not count advanced skips as campaign retention. Allow an optional second attempt; distinguish frustration from motivated replay.
5. Conclude with **“Would you choose another route now? Why or why not?”**, **“Which move felt most like a decision?”**, **“Which object or control would you change?”** Avoid promising fun or asking whether our design is good. Save CSV locally. Do not upload personal observations unless explicitly authorized.

| Signal | Recording rule / decision |
|---|---|
| First delivery | Elapsed seconds, separately record load time. If >20s in more than one session, inspect first input/mis-taps and cue placement before content tuning. |
| Understanding | At first deliberate alternative, note anticipated vs actual moving end/landing/delivery. Repeated wrong forecasts mean fix the preview, not artificially lower par. |
| Interest | Voluntary next route at ~1 minute; count people, not click events. Separate externally interrupted sessions. |
| Retry | Note self-initiated retry/undo after an error and what the person wanted to improve; a forced replay is not retention. |
| Stop | Time, route, stated reason, interest in another session (yes/no/unsure). No return rate can be inferred without a subsequent observation. |
| Scope | Five qualitative sessions reveal failure modes; they are not statistically reliable D1/D7 or revenue estimates. Track human results or portal-controlled playtests later using permitted tools only. |

The initial check should not require clearing any personal save. The private test kit uses separate keys and contains no portal SDK or ad button. Use its local server instructions rather than posting it online.

## What the actual development revisions changed

- The first independent source census reproduced both v1 traps. A separate Chromium fixture deliberately loads those exact original boards into the v2 runtime, clicks the no-cost recovery and finishes each run using keyboard input. In original #40 three moves remain despite a lost position; in #36 the first non-winning visit occurs on the fifth supplied move. Recovery returns exactly one swing here (to 1 or 4 respectively), persists that position and refunds its cost. Data: `evidence/qa/v1-traps-v2-ui.json`. The Chromium recovery fixture deliberately creates each historically losing state; it does not change the final campaign.
- The first 12 candidate routes, including beginning and advanced situations, were solver-checked and actually played through Chromium before the full campaign balance pass. The opening and initial chapter introductions were deliberately approachable. The first 108-route audit found **176 losing positions across eight boards** and individually inert rule families. The team changed those physical boards; repeat audit cleared them. The last pass replaced the two jobs on #8 with a cross-courtyard pair and provided an actual three-order seating conflict on #19. Uniform wins on those boards dropped from 98.9% to 43.5% and 94.7% to 54.0%, respectively; both remain readable introductions, not bottlenecks.
- Frozen atlas SHA-256 `aac989ec0c327e2ef03168d57defad8ca1d8fa72693ad0921db7c7b9f745effb`: 108 distinct footprints, 108 distinct rule fingerprints. 28,134 reachable positions, **zero without a winning route**. Every fitted rule family removes one or more otherwise-legal options somewhere on its board. Every canonical optimal path finishes; optimal paths span 1–21 swings. Greedy C fell from 90.02% of initial routes ≤40 to 57.69%; uniform A fell from 45.38% to 13.93%. Averages outside first three: 11.50% and 56.48% respectively. The 4-ply planner rose from 96.35% to 97.50% overall. Meaningful forward choices on an optimal route rose from 4.60 to 8.77, while average legal options rose only from 2.40 to 2.65. Some of the aggregate change comes from longer routes; see length-matched bands and exception counts in the paired report.
- 46 of 105 non-tutorial routes still individually allow a greedy player to win at least 60% of attempts within 40 moves; some are deliberate teaching routes and others need people to establish whether their decisions are enjoyable. The skill proxy's final-world curve is not uniformly steep: #89 and #108 are candidates for an uncoached advanced test. These are expert design priorities, not observations of humans. No D1/D7, portal acceptance probability or revenue claim is made.

## Running the local checks and test kit

```sh
node --test tests/game-v2-*.test.mjs
node tests/game-v2-browser-recovery.cjs         # Playwright Chromium; v2 runtime with v1 trap fixtures
node tools/difficulty-playtest.mjs              # final 12-route local kit, QA only
node tools/difficulty-slice-smoke.cjs           # actual Chromium input on all 12
node tools/difficulty-observer-test.cjs         # optional local timing consent, export and reset
```

The QA ZIP includes playable `evidence/playtest/final-slice/index.html`, the blank five-session observer form, all 108 briefs and a blank manual route-balancing sheet. `evidence/playtest/README.md` gives Safari private-LAN and local desktop launch steps. The prototype pass is archived separately as `first-slice` and is not the final product. No live link or external research service is required. Optional, explicit per-session timing is disabled by default, stored solely in the current browser tab, and can be exported locally or reset; no person has been tested. Repeat the final-slice builder after runtime visual changes if using these samples for a fresh test.

Automated browser scripts are optional development tools, not runtime dependencies. The recorded test used the Node package `playwright@1.62.1`. In an isolated development copy without it, install that version locally with `npm install --no-save --package-lock=false playwright@1.62.1` and run `npx playwright install chromium` (or use an already installed compatible Chromium). The sample smoke accepts `CHROMIUM_PATH=/absolute/path/to/chromium`; tests based on the QA harness accept `QA_CHROME`. The precise browser build used for each trace is in its raw evidence. These steps install developer tooling only; they are not necessary for offline play.

A literal repeat-input stress test is separate from strategy C (which actually recognizes a delivery). Across final campaign #4–108, selecting the first available socket in keyboard reading order for up to 40 swings clears only 1/105, the deliberately early two-seat lesson #5; always choosing the last, alternating the outermost choices, or cycling the first four indices clears 0/105. These are four precisely defined mechanical patterns, not a proof against every input strategy. Raw per-board deterministic outcomes: `evidence/difficulty-repeated-inputs.json`; reproduce with `node tools/difficulty-patterns.mjs`.
