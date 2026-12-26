# Independent product review · Roofstep 2.0
Decision: **advance to private playtesting, not an unconditional recommendation to launch**. The puzzle is functional and the balance improvement is measurable. There is no human retention, portal approval, or evidence from a physical handset. This review is by the internal QA specialist, not an employee or reviewer of any portal.

## Independent method and gate history
- **Baseline:** made a read-only copy of original GitHub snapshot 379f288, built that copy, ran the original 20 unit tests and original rule/extended-generator, render, audio, mobile browser, edge, portal, performance and 60-route traversal harnesses (see `evidence/qa/baseline.log`). Walked original full campaign with hints: 180/180. Real legacy app replayed route 1 over the in-progress route 2. CSS/viewport measurements and actual before screenshots retained.
- **Playable slice:** 12 early-to-advanced representative dispatches were run in actual Chromium before content acceptance; proof, playtest package, timed automation and neutral observation forms are in `evidence/playtest/`. This verified input and rule behavior, not enjoyment. First-tap delivery survived. Routes were tuned against strategic choice, not just length.
- **Integration:** first 108-course build: independent minimum 1,312 swings; every route won by both clean and assisted real-pointer campaigns. Complete state graph still had 176 unwinnable positions. Removing offending designs/stale fittings changed the actual maps and witnesses. In a second iteration (#8 and #19) superficially forked but easy ticket placements were replaced, increasing combined optimum from 1,320 to 1,326. Other defects found: Classic checkmarks leaked into Challenge, victory stamp from 60 old levels appeared as completion of 108, Challenge badge not shown. Fixes and direct regressions are in `receipt-regression.json` and `storage.json`. Initial pointer runs are archived under `evidence/qa/iteration2`.
- **Final content:** second independent shortest-path computation, implementation with integer cells/bitmasks and dot-product turns, no imports from the game engine. Every optimal route subsequently replayed with the real production move validator. 108/108, **1,326 optimal swings**. Two further independent Chromium pointer traversals on the final atlas from empty storage: **324/324 with no hints; 216/324 with one concrete hint on each route**. Pointer coordinates from the game's published camera geometry, actual browser mouse events, controller/solver never driven through a private runtime API. Only the requestAnimationFrame clock accelerated for the marathons. Real-time interaction tests are separate. No runtime JS error or forbidden remote request in either marathon. Run metadata, records and solution coordinates in `evidence/qa/`.
- **Graph:** exact reverse distances (game-design team), 28,134 reachable campaign states, zero losing states in the revised set. QA independently checked each initial optimum, not each team's entire reverse graph. Separately verified 365 UTC Daily dates and 180 Endless legs (three seeds, 60 in each), deterministic regeneration and actual engine replay. These are not 545 real-time human sessions.
- **Real browser coverage:** Chromium 158, Firefox 153, and desktop Linux WPE WebKit 26.5 all completed a basic route, sticky hints, undo/reload, replay segregation, clean and assisted records, keyboard/settings, challenge failure/retry, daily receipt and Endless resumption. Chromium completed 5 consecutive Endless legs by real touch events in an emulated viewport; each other engine 1. Negative Energy test exhausted a shift with actual swings and started a new one. All four modes usable without rewarded ads. WPE WebKit != actual Safari/iOS; no physical devices. Synthetic cadence at 30, 60, 90, 120 and 144 Hz on real Chromium preserved one move during simulated hidden-state pause and rotation; not a claim of measuring those hardware refresh rates.
- **Display:** 23 viewport entries (including repeated 640×360 as mobile and portal), 320×568 to 1920×1080, landscape/portrait/iframe. Hid no text to pass audit. Measured visible DOM text under real fonts/transforms at 800×450 DPR1, EN+CS incl guide, dialogs, atlas, stats, workshop and Czech receipt. Minimum 11 CSS px; renderer uses vector symbols rather than Canvas text. DPR2/3 first-delivery touch inputs passed. The audit is not proof every screen fits without scrolling; atlas, dialogs and workshop are intentionally scrollable. No physical accessibility audit or thermal soak.
- **Data:** original partial/full-60 saves migrated without changing the bytes of the old key; legacy 180 stars, existing cosmetics and untagged old records survived in a separate legacy category. Invalid journal restarts with a note. Reload after migration idempotent. Tested invalid JSON, missing fields, denied storage, quota error, fresh isolated context, assistance persistence after undo/reload, UTC rollover, replay vs main. No simulated SDK presented as a real logged-in account. Historical v1 records had no hint flag; migration deliberately does **not** invent clean wins. Untagged records are kept in legacyBest.

## Recheck of the 19 reported baseline problems
| # | Finding and evidence |
|---|---|
|1|60 original routes confirmed; now six worlds × 18. 108 separate symmetry-canonical footprints and complete fingerprints confirmed in content audit. This does not imply 108 unrelated mechanics.|
|2–5|Original mean choices per reachable nonterminal state averaged per level: **2.40**. Uniform A 45.38%, non-backtracking B 76.82%, greedy C 90.02% success ≤40. Same 1,000-trial per strategy/level protocol now A **13.93%**, B **33.55%**, C **57.69%**, 4-ply D **97.50%**, optimal 100%. Outside tutorials A **11.50%** and C **56.48%**, below design ceilings. Difficulty not proven enjoyable.|
|6|Actual original hinted 60-route traversal got 180 stars. New actual 108-route assisted traversal tops out at 216. Clean best/assisted best stored separately. Guide reading unpenalized.|
|7–8|Original progression display/thresholds exposed four bridge colors and four crew. Revised workshop contains eight each, separate milestone badges, visible next requirements and landmark completions. Their motivational value is a hypothesis.|
|9–11|Baseline phone screenshots and new six-world sheet reviewed visually. Lighter playable board, seaside lighthouse, red-roofed old town, culverts/chimneys, dock cranes, snowy silhouettes and aerial spires; illustrated depot/atlas replace dark dispatch forms. Square rooftops still recur across districts.|
|12|Original source scheduled win transition after 410 ms (40 ms reduced motion), ending gameplay draw. New result keeps same canvas alive, lets tile/particles complete, can proceed quickly; distinct receipts at world and campaign end. Assistance is labeled.|
|13–14|Portrait HUD/board and passenger manifest fill the view more effectively; new input uses square-preserving projection. Goal badges, hats and tiny fittings remain visually busier on dense late routes. Roof centers can be tapped, rather than tiny badge pixels.|
|15|Original route 36 path (1,1)→(0,2)→(0,1)→(1,1)→(1,0) led to 2 reachable losing states, 1 immediately legal exit. Original 40 path (1,2)→(2,1) led to 12 reachable losses, 3 immediate exits. Exhaustive baseline world analysis counts more placements on route 40 from other prefixes. New campaign graph has 0 losing states. Timeouts explicitly distinct from no solution.|
|16|Original real-browser reproduction: selecting completed route 1 replaced main route index 1/path length 1 with index 0/path length 0. Real v2 replay preserved in-progress main path, including subsequent return and reload.|
|17|Original @800×450 minimum CSS px: depot 8.64, HUD 7.68, result 9.12, atlas 8.32. New sampled EN/CS screens at least 11.|
|18|Original build had same CrazyGames output key/folder with `--full` changing payload. New physically separate basic/full directories; portal harness checks package isolation.|
|19|Confirmed v1 shared guard `playCount>=3` and `now-lastAdAt>180000` in original source. New Poki path exempts local cadence; dedicated lifecycle/mock + package checks. No external ad impression or payment tested.|

## Commercial critic scorecard
**Scale:** 1 unacceptable, 5 usable with clear risk, 8 strong candidate, 10 exceptional validated product. Scores are expert estimates of this build, not human-panel results or portal grades.

|Area|Score|Concrete rationale|
|---|---:|---|
|Originality|8|A walking quarter-turn bridge whose endpoints carry individual passengers gives a recognizable interaction and an intrinsically visible rule.|
|First impression|8|Direct playable scene rather than splash/menu, brass pivot, saffron truss and a single luminous socket. The symbol on a tiny destination sign is less immediate than the bright roof.|
|First 30 seconds|8|A real one-input delivery opens the first receipt and paint reward. Engine latency is not the time a new person will take to notice the socket.|
|First minute|7|Players can immediately continue, route 3 forks and a two-seat situation arrives early. New users' anticipation of which passenger follows which end is untested.|
|Core mechanic|8|Both ends can legally keep the same pivot; actual pointer/keyboard replays confirm correct boarding, carriage and arrival. No arbitrary loss for poor timing in Classic.|
|Difficulty|8|Uniform and greedy bots now fall below both specified non-tutorial ceilings; planning succeeds. World 1 still allows 92.29% greedy wins, suitable for learning but possibly too forgiving for expert players.|
|Strategic depth|8|Planned bot succeeds 97.50% vs greedy 57.69%; 3–4 tickets, two seats, one-way approaches and positive/negative shutters reward ordering. This gap is measured, not proof people will plan similarly.|
|Variety/repetition|7|108 distinct roof graphs, but every move remains a quarter turn on a square footprint. On a longer session, repeating pickup/delivery may outlast the novelty of new facades.|
|Motivation to continue|7|First stamp, illuminated destination and immediate next route are concrete; Daily/Endless reframe the same rules. No voluntary return or Day-1 retention data.|
|Rewards|7|Visible crew/livery thresholds and world landmarks; early cosmetics arrive quickly. No external obligation or wait, but late cosmetics may not motivate a score-averse player.|
|Graphics|8|Roof tiles have metal trim, shingles, a consistent brass bridge and six distinct skylines. Thin destination icons compete with decoration on dense boards.|
|Animation|7|Readable quarter swing and latch, offboarding/rail effects persist under result; reduced motion available. A receipt necessarily covers part of the celebration, especially on portrait.|
|Audio|7|Separate volume, mute and motion controls, original procedural motifs and dedicated mechanical/delivery cues; functional audio graphs tested. No human listening-fatigue or iOS speaker test.|
|Mobile controls|8|Actual emulated touches, single-pointer wins at DPR2/3 and common portrait/landscape shapes. Completion tested with visible roof centers. Physical iPhone/Android safe-area and interruption behavior remain gates.|
|Performance|7|About 221 kB transferred to first playable callback in the instrumented web build; frame rate depends on CPU and concurrent work. The 4× CPU stress sample missed 60 Hz and under concurrent load its p95 input-to-callback exceeded 65 ms. The raw performance reports distinguish conditions; not hardware proof.|
|Technical stability|8|Exact optima, 3 real browser engines, full progression, local fallback, independent regression. No privacy/rights/portal sign-off implied.|
|Marketing|7|Real screenshots show the hero and six worlds; portrait/landscape assets separate. A crowded late-game board is less readable at small discovery-card sizes. No real CTR or A/B results.|
|Portal compliance|6|Separated adapters, Basic non-monetized, test-only GD when ID missing. Local SDK mocks cannot establish real ad fill, private ingestion checks, account transitions or legal terms.|
|Commercial potential|6|A clear thumbnail premise + small payload is promising, but human retention, session length, discovery, revenue and platform acceptance remain unmeasured.|

**Five biggest rejection risks**, in order: (1) unknown human first-minute comprehension and voluntary continuation, (2) late-session repetitive puzzle rhythm despite new geometry, (3) symbols/overlapping information at portrait size on advanced boards, (4) physical-device sustained FPS, OS interruptions and real audio not tested; 4× stress misses 60, (5) no portal QA/account/contract sign-off or real-world marketing conversion. Do not paper over these with a larger star count or an average of these scores.

## Release-candidate rejections and fixes
1. The pre-focus Web ZIP allowed a still-visible iframe to keep rendering and playing sound after a real click outside it. A trusted browser blur left AudioContext running and 18 game frame callbacks in the following 300 ms. The corrected archive (`357dc922…`) recorded **zero frame callbacks**, suspended AudioContext, then resumed both when the player returned. This was real local browser focus movement, not an injected focus event. See `evidence/qa/focus-before.json` and `focus-after.json`. Changes did not conflate focus with external ad lock.
2. Decoding the initial pair of CrazyGames previews revealed the first frame was the playable board instead of the corresponding illustrated cover. The producer was asked to correct both images in the actual MP4 files, not their metadata. **Retest passed** after changing the two actual videos. Independently decoded first/mid/end of each final H.264 file and visually inspected the new contact sheet. Both CrazyGames clips now start with the correct illustrated cover, then genuine gameplay; first-frame mean absolute RGB error against resized cover was 3.15/255 landscape and 0.63/255 portrait. Landscape 1920×1080 at 30 fps, 17.93 s, 3,237,895 bytes; portrait 1080×1620 at 30 fps, 17.97 s, 3,279,800 bytes. Poki 1080×1080, 60 fps, 300 frames, 5.00 s, 772,631 bytes. All three have zero audio streams, and the sampled frames showed no black leader, black padding, ad text or cursor. Poki's capture manifest records 300 browser screenshots on fixed 1/60-second simulation steps (not a physical recording). Evidence: `evidence/qa/video-probe.json`, `video-start-middle-end.jpg`, `iteration3-pre-focus/videos-before-cover-fix.jpg` and `evidence/poki-fixed-capture.json`.

## Reproduce the independent checks
From the extracted source tree, use Node ≥20. Build and rule tests have no runtime package dependencies. For the optional browser checks use the measured Playwright 1.62.1 in a development-only environment: `npm install --no-save --package-lock=false playwright@1.62.1`, then `npx playwright install chromium firefox webkit` (Linux distribution dependencies may be needed). Video metadata/contact-sheet tests use FFmpeg/ffprobe and Pillow. A standard Playwright browser install is supported, or set QA_CHROME, QA_FIREFOX and QA_WEBKIT to explicitly installed engines. Browser HTML loads and SDK mocks stay local. Commands:
~~~sh
npm test
node tests/qa-v2-rules.mjs --extended
node tests/full-campaign.cjs
node tests/full-campaign.cjs --assisted
node tests/full-campaign.cjs --file=/absolute/path/Roofstep.html
node tests/qa-v2-browser.cjs --engine=chromium
node tests/qa-v2-browser.cjs --engine=firefox
node tests/qa-v2-browser.cjs --engine=webkit
node tests/qa-v2-display.cjs
node tests/qa-v2-storage.cjs
node tests/qa-v2-cadence.cjs /absolute/path/Roofstep.html
node tests/qa-v2-focus.cjs /absolute/path/Web focus-after
node tests/qa-v2-receipts.cjs
# With the marketing bundle extracted into marketing/:
python3 tests/qa-v2-media.py
# For an extracted Web ZIP, point both tools to the directory containing index.html:
node tests/qa-v2-browser.cjs --engine=chromium --dir=/absolute/path/Web
node tests/qa-v2-display.cjs --dir=/absolute/path/Web
~~~
### Byte-identical final game checks
- `Roofstep.html`: SHA-256 `73ad3d2beb3a2d25a90f6ff44e24dd10ea2b12b77df9512360c24386cf395000`, 220,592 bytes. Opened offline using file://, empty browser context, 1,326 actual pointer swings across 108 routes, **324 stars**, zero hints. Saw the campaign finale and confirmed next goes to the atlas.
- `Roofstep-Web.zip`: SHA-256 `357dc922da592b193e29ba52b0a5e2f4e5ed70408b75f964ac674cbb3c6737c4`, 80,629 bytes. Extracted index.html, game.js and style.css, served from a nested local HTTP path. 1,326 swings and 108 explicit hint confirmations; **216 stars**. Separate real-time input/state suites also passed in Chromium, Firefox and WebKit WPE, with zero captured errors/outside requests. Tested in headless Linux, not on physical mobile or a portal.
- Source/QA/Marketing archives are content artifacts, not playable game binaries. Their integrity is independently addressed by pack/reopen, extraction and checksums, not by implying they were all run as games.

**Release recommendation:** Test five unaided beginners using the supplied form, check a physical Safari/iPhone, Android and Chromebook, and then use the portal's own controlled preview environment. Do not call style scores or local SDK harnesses an approval. See packaging/portal evidence for exact archive checks.
