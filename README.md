# Roofstep 2.1 — The Walking Bridge

An original bilingual, single-player HTML5 rooftop courier puzzle. Swing a mechanical walking bridge around either pinned end, pick up two couriers automatically, and plan deliveries to their matching destinations. No accounts, backend, multiplayer, purchase or third-party tracking required in the portable game.

## Run locally

- Double-click the delivered `Roofstep.html` on a desktop browser for completely offline play. For mobile Safari, use a private HTTPS preview or serve the `Roofstep-Web.zip` extracted folder on a trusted local network, then open its `index.html` URL. iOS file previews are not guaranteed to execute scripts. Do not upload to a public hosting service without authorization.
- From the complete source: Node.js ≥20 and Python 3; `npm ci --ignore-scripts --no-audit --no-fund`, `npm test`, `npm run build`, `npm run verify:build`, `npm run package:games`. No mandatory runtime dependencies. `npm run serve` runs a local server for source development; see its console URL. No automatic deployment or GitHub push occurs.
- Use mouse/touch on highlighted rooftops; keyboard arrows select a legal socket, Enter/Space swings, Z undo, R restart, H hint (confirmation), P/Escape pause. Let the moving bridge finish seating before the next swing. New players start on the board; pause opens the depot, map, modes, settings and the route guide.
- Four modes: Classic, Challenge (measured movement budget), Daily (UTC), Endless (energy/score). Each has its own progress/records. Concrete hints cap the current attempt at two stars; free rule guide does not. Restart clears hint usage for that attempt. If a losing state is **proven**, recover to the latest known solvable position; a solver cutoff is never classified as dead.

## Development and distribution

`src/engine.mjs` (immutable rulebook and search), `src/levels.mjs` (campaign, deterministic challenges), `src/progress.mjs` (pure versioned save rules), `src/app.mjs` (lifecycle/controller), `src/render.mjs` (square-grid 2.5D projection), `src/ui.mjs` and CSS (persistent canvas/UI), `src/audio.mjs` (original WebAudio), `src/platform.mjs` (isolated SDK adapters). The dependency-free build packs the local module graph; each portal's own SDK is loaded only in that portal's version.

- `npm run build` makes physically separate `build/standalone`, `web`, `poki`, `crazygames-basic`, `crazygames-full`, `itch` and `gamedistribution-test-only`. `build/manifest.json` contains exact file SHA-256 and sizes. `npm run build:gd-production` requires the assigned GameDistribution `GD_GAME_ID` (configuration example in `config/`); do not use a fictitious production ID.
- `npm run package:games` writes standalone and clean ZIPs in `delivery/` and verifies by extraction. `npm run package:all` also bundles source, marketing and QA. `npm run qa:portal`, `npm run qa:performance` and capture tools use optional Playwright browsers (see QA report for executable/environment). `node tools/difficulty-report.mjs` or the explicit commands in `docs/GAME-DESIGN-V2.md` run difficulty evidence. The test/CI workflow has no deploy step.
- Existing `roofstep.dispatch.v2` is read-only during migration; v3 is written separately. Rewritten legacy journals cannot safely be replayed and restart with an explanation, while progress, awards and valid records are preserved. Completed-level replay has a separate save slot. Invalid storage fails closed to a playable session.
- The 2026-12-26 baseline was verified against public `main`, commit `379f288439c1f09fd77dea02adb8e56910fcd927`. Baseline HTML is included for local comparison. The owner explicitly authorized publishing 2.0 and subsequent 2.1 feedback changes via GitHub Pages; no game portal submission was authorized. See [the 2.1 patch notes](docs/RELEASE-2.1.md).

## Commercial readiness

Consult `PORTAL-CHECKLIST.md` and `.csv`, `QA-Report.md` and `TODO.md`; these distinguish local tests, SDK doubles, real devices, final account/portal verification and contract decisions. A locally runnable bundle is not portal approval. No portal upload, contract acceptance, external contact or payment was made. Poki exclusivity versus non-exclusive multi-portal distribution must be decided by the owner after seeing applicable terms. Human playtest protocol and anonymous observation form are in the QA package; fun and retention cannot be proven by automation.

See `CHANGELOG.md` for concrete changes, `docs/` for implementation evidence, and `marketing/` for original artwork and actual browser captures. Historical v1 reports are labelled as baseline rather than evidence of new behavior.
