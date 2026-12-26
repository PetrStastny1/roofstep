# Roofstep: selected independent execution logs

Real output from local runs. Dates UTC, 2026-12-26. Pre-freeze geometry and the initial CSS integration observation are not presented as final-release coverage. All captures use a software/headless desktop environment.

## Pure rules and oracle BFS

~~~text
Independent synthetic rule suite PASS.
Campaign count=60; both BFS solvers and replay PASS; par range=1..19; measured 93ms
24 generated challenges independently solved, deterministic, replayed.
~~~

## Real source browser, 60 campaign stages

~~~text
mouse: Language, audio controls and reduced motion persisted across full reload.
mouse: First campaign delivery and result, replay, unlock, undo, restart, and in-progress recovery passed.
mouse: daily solved using real mouse events; next screen and progress verified.
mouse: endless solved using real mouse events; next screen and progress verified.
mouse: campaign: completed through route 10
mouse: campaign: completed through route 20
mouse: campaign: completed through route 30
mouse: campaign: completed through route 40
mouse: campaign: completed through route 50
mouse: campaign: completed through route 60
{"frames":120,"totalMs":2067,"medianMs":16.7,"p95Ms":16.8,"maxMs":49.9,"userAgent":"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.8127.0 Safari/537.36"}
PASS source-mouse, Chromium 158.0.8127.0; direct controls: campaign,character,close,daily,district,endless,hint,home,language,level,motion,music,next,pause,play,replay,restart,resume,rewards,settings,sfx,stats,theme,undo; no captured page/console errors or external HTTP requests.
~~~

## Source, touch/device rotation and guide regression

~~~text
touch: Language, audio controls and reduced motion persisted across full reload.
touch: First campaign delivery and result, replay, unlock, undo, restart, and in-progress recovery passed.
touch: daily solved using real touch events; next screen and progress verified.
touch: endless solved using real touch events; next screen and progress verified.
{"frames":120,"totalMs":2017,"medianMs":16.7,"p95Ms":16.7,"maxMs":33.3,"userAgent":"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.8127.0 Safari/537.36"}
PASS source-touch, Chromium 158.0.8127.0; direct controls: campaign,close,daily,district,endless,guide,guide-back,hint,home,language,level,motion,music,next,pause,play,replay,restart,resume,rewards,settings,sfx,stats,undo; no captured page/console errors or external HTTP requests.
~~~

## Packed standalone via file URL, desktop final

~~~text
mouse: Language, audio controls and reduced motion persisted across full reload.
mouse: First campaign delivery and result, replay, unlock, undo, restart, and in-progress recovery passed.
mouse: daily solved using real mouse events; next screen and progress verified.
mouse: endless solved using real mouse events; next screen and progress verified.
{"frames":120,"totalMs":2100,"medianMs":16.7,"p95Ms":16.8,"maxMs":49.9,"userAgent":"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.8127.0 Safari/537.36"}
PASS file-mouse, Chromium 158.0.8127.0; direct controls: campaign,close,daily,district,endless,guide,guide-back,hint,home,language,level,motion,music,next,pause,play,replay,restart,resume,rewards,settings,sfx,stats,undo; no captured page/console errors or external HTTP requests.
~~~

## Packed standalone via file URL, touch

~~~text
touch: Language, audio controls and reduced motion persisted across full reload.
touch: First campaign delivery and result, replay, unlock, undo, restart, and in-progress recovery passed.
touch: daily solved using real touch events; next screen and progress verified.
touch: endless solved using real touch events; next screen and progress verified.
{"frames":120,"totalMs":2017,"medianMs":16.7,"p95Ms":16.8,"maxMs":33.3,"userAgent":"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.8127.0 Safari/537.36"}
PASS file-touch, Chromium 158.0.8127.0; direct controls: campaign,close,daily,district,endless,hint,home,language,level,motion,music,next,pause,play,replay,restart,resume,rewards,settings,sfx,stats,undo; no captured page/console errors or external HTTP requests.
~~~

## Web Audio runtime and digital samples

~~~text
PASS actual Web Audio waveform samples in Chromium 158.0.8127.0 {"peakMusic":0.06397933512926102,"peakBothMuted":0,"effectPeaks":{"move":0.0895690992474556,"lock":0.15871097147464752,"board":0.05883018299937248,"deliver":0.08935514837503433,"win":0.15988363325595856,"undo":0.042083896696567535,"error":0.08291438966989517}}
Resume/suspend/destroy switched actual AudioContext running/suspended/closed. No listening/hardware claim.
~~~

## Keyboard, record replacement, failing/no storage

~~~text
normal first keyboard swing to receipt: 750ms
bad-save first keyboard swing to receipt: 719ms
denied first keyboard swing to receipt: 718ms
PASS real Chromium: keyboard-only all 1/2/3 star tiers, record improvement, slower replay retains best, malformed save boots, blocked Storage API still playable.
~~~

## Rendering point-sweep and six district captures (pre-freeze)

~~~text
{"out":[{"w":907,"h":407,"legalTargetCenters":1244},{"w":360,"h":500,"legalTargetCenters":1244},{"w":640,"h":225,"legalTargetCenters":1244},{"w":320,"h":270,"legalTargetCenters":1244}],"bad":[]}
Real local Chromium 158.0.8127.0: 240 board-size/route combinations exercised; six diagnostic canvas captures written.
~~~

## Frozen atlas renderer recheck

~~~text
{"out":[{"w":907,"h":407,"legalTargetCenters":1229},{"w":360,"h":500,"legalTargetCenters":1229},{"w":640,"h":225,"legalTargetCenters":1229},{"w":320,"h":270,"legalTargetCenters":1229}],"bad":[]}
Real local Chromium 158.0.8127.0: 240 board-size/route combinations exercised; six diagnostic canvas captures written.
~~~

## Extended generation/property run

~~~text
Independent synthetic rule suite PASS.
Campaign count=60; both BFS solvers and replay PASS; par range=1..19; measured 74ms
24 generated challenges independently solved, deterministic, replayed.
Extended PASS: 545 additional scenarios; every UTC date of 2027 (365) and three 60-stop Endless runs (180). Exact par, deterministic output and solution replay. Highest observed par 18.
~~~

## Independent re-run of producer/engine/SDK/unit suites

~~~text
✔ first delivery with exactly one quarter-turn and no mutation (2.399424ms)
✔ four independent entry restrictions and permitted direction (0.704613ms)
✔ two seats; drop before pickup; switch is permanent (1.102125ms)
✔ asynchronous solver, cancellation, bounded exhaustion, unreachable goal (0.928792ms)
✔ identity of pivot, geometry, capacity and delivery monotonicity across a reachable graph (10.402806ms)
✔ controller: campaign win, record, resume journal, undo, restart, locale, layered pause, daily, endless (mock UI/clock) (29.813117ms)
✔ controller: requested ad blocks input; completed reward survives reload and restarts of the same route (15.630726ms)
✔ controller: ad no-fill grants nothing and navigation stays available (5.065464ms)
✔ 60 distinct campaign manifests, six districts, all exact pars, no decorative-only fittings (71.278014ms)
✔ Daily reproducibility, independent seeds, certified optimum on sampled dates (286.511686ms)
✔ Endless seeds, scaling bands, independently replayable per-leg saves (702.912482ms)
✔ advanced fittings block a genuine alternative; capacity and shortest-path audit (20.435332ms)
✔ standalone never initializes foreign SDK; memory fallback if storage is forbidden (3.509544ms)
✔ Poki: deduplicated init/load/start/stop; rejection resumes without granting reward (7.654031ms)
✔ Poki: reward only on explicit true; localStorage round-trips across instances (1.084642ms)
✔ CG Basic uses SDK data exclusively; no ads; lifecycle and completion de-duped (1.351801ms)
✔ CG Full: request blocks immediately; mute only while playing; master mute survives ad; duplicate callbacks ignored (1.232759ms)
✔ CG Full: adError does not reward or lock controls, no mute flicker for unfilled placement (0.789082ms)
✔ CG Disabled or throwing SDK never advertises or writes a competing browser/cloud save (0.812955ms)
✔ storage quota failure preserves new state for this session only (0.373917ms)
ℹ tests 20
ℹ suites 0
ℹ pass 20
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1328.445878
~~~

## Frozen standalone exact artifact, final paired screen regressions

SHA-256 of exact standalone before/after both tests: 766310b9d9298c95375b5813da2a0223eb4e4f16378a7bfdda56f43855cb7f47. Both independent browser contexts started from an empty save.

~~~text
mouse: Language, audio controls and reduced motion persisted across full reload.
mouse: First campaign delivery and result, replay, unlock, undo, restart, and in-progress recovery passed.
mouse: daily solved using real mouse events; next screen and progress verified.
mouse: endless solved using real mouse events; next screen and progress verified.
{"frames":120,"totalMs":2017,"medianMs":16.7,"p95Ms":16.8,"maxMs":33.4,"userAgent":"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.8127.0 Safari/537.36"}
PASS file-mouse, Chromium 158.0.8127.0; direct controls: campaign,close,daily,district,endless,guide,guide-back,hint,home,language,level,motion,music,next,pause,play,replay,restart,resume,rewards,settings,sfx,stats,undo; no captured page/console errors or external HTTP requests.
touch: Language, audio controls and reduced motion persisted across full reload.
touch: First campaign delivery and result, replay, unlock, undo, restart, and in-progress recovery passed.
touch: daily solved using real touch events; next screen and progress verified.
touch: endless solved using real touch events; next screen and progress verified.
{"frames":120,"totalMs":2000,"medianMs":16.7,"p95Ms":16.7,"maxMs":16.8,"userAgent":"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.8127.0 Safari/537.36"}
PASS file-touch, Chromium 158.0.8127.0; direct controls: campaign,close,daily,district,endless,guide,guide-back,hint,home,language,level,motion,music,next,pause,play,replay,restart,resume,rewards,settings,sfx,stats,undo; no captured page/console errors or external HTTP requests.
~~~
