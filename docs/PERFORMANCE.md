# Performance & release diagnostics

Test environment: actual headless Chromium 158.0.8127.0 / Playwright 1.62.1 on Linux, software graphics (SwiftShader). No network throttle or mobile CPU emulation. **Not a physical iPhone, Android phone, mobile GPU, Safari or WebKit benchmark.** The player delivers local original Canvas 2D art; a per-level, resolution-matched background caches static buildings; animated bridge, couriers and markers are redrawn. Backing-store DPR is capped at 2 and rendered pixels at about 2.35 million per canvas. Hidden pages and the pause dialog suspend gameplay frames.

## Final isolated sample

Each row ran in a separate freshly launched browser process with a clean context. The game was opened as the one-file offline distribution. A DOM click/tap started a real game. The two late-route profiles used seeded local progress **only to open route 60**; no production debug hooks. The first 15 game callbacks warm the cache; then 134 consecutive frame intervals were measured during the board's normal idle animation. CPU column is the JavaScript frame callback, not GPU-present time. Heap is a point-in-time V8 measurement via CDP, not total system memory.

| Viewport / DPR | Campaign route | Mean FPS | P95 interval | Longest interval | Draw P95 | Menu visible after navigation | DOM click → first game frame | V8 heap |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 907×510 / 1 | 1 | 60.00 | 16.8 ms | 16.8 ms | 2.0 ms | 106.6 ms | 38.0 ms | 5.1 MiB |
| 360×640 / 2 | 60 | 60.00 | 16.8 ms | 16.8 ms | 1.8 ms | 103.9 ms | 43.5 ms | 4.3 MiB |
| 800×360 / 2 | 60 | 60.00 | 16.7 ms | 16.8 ms | 1.8 ms | 78.4 ms | 29.0 ms | 4.7 MiB |

Source: `tests/performance-results.json`. These are short local samples, not a production loading guarantee or a promise of sustained 60 FPS.

## Adverse observations (retained, not averaged away)

Earlier integration runs used a shared browser process with separate contexts while the host was also doing QA/capture. Desktop averaged 60 FPS. DPR2 late-map mean frame rates were 22.09/19.61 FPS in pass 1 and 16.02/16.11 FPS in pass 2. Pass 2 contained maximum gaps of 6,116.5 and 6,016.4 ms. In pass 3 portrait recovered to 58.27 FPS; landscape still had a 4,483.1 ms gap, with 1.5 ms and 1.2 ms JS draw callbacks on either side and no corresponding observed JS long task. See `tests/performance-pass1.json` through `pass3.json`.

A separate blank-page/simple-canvas control at DPR2 measured 60 FPS, opening tutorial ~59, and a late map could still stall. In controlled landscape variants the stock renderer also produced one clean 60 FPS run. Forcing static/main canvases to CPU rendering or forcing DPR1 **did not consistently remove stalls**; these changes were not shipped. An isolated run with fresh processes gave the final table above. This does not establish a definitive stall cause. Before commercial release, run a several-minute late-district soak with real input and orientation/background changes on at least a mid-tier Android and an iPhone. Measure presented frames under thermal load; test Web Audio resume, safe areas and touch latency. No real-device result is being claimed.

## Reproduce

```sh
node tools/build.mjs
node tools/verify-build.mjs
node tests/performance.cjs
node tests/browser-platform.cjs
```

These last two scripts need Playwright plus a local Chromium executable. Set `ROOFSTEP_CHROMIUM` if it is not at Playwright's default location. The optional `ROOFSTEP_CHROMIUM_ARGS_MODULE` accepts a compatible local launch-args module. No browser binary is bundled in a game or source archive. Integration tests serve loopback-only mock SDK responses; no live portal/account/advertising requests.
