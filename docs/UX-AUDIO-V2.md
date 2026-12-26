# Roofstep 2 • Interface, accessibility and sound

## Player-facing work

A first-time player sees the bridge, the onboard courier and the illuminated destination on launch. A single tap delivers the courier; no front-page click or settings dialog is required. Once visited, the depot is an illustrated transit poster with four routes into the game. The map is a ticket atlas: district seals, locked stops, stable level numbers, clean and assisted records, restored windows and a final beacon. Status information uses a shape, icon and label, not colour alone. Play never asks the player to drag the board.

- The board canvas and rendered scene survive the result transition. A stamped postcard sits over them; completion celebration does not wait on a route-selection timer. Next accepts a deliberate fresh tap; a brief input guard excludes the finishing tap. No automatic advancement.
- The first four contextual tips can be skipped. The free route guide under Pause explains the current assignment and only the mechanisms present. Asking for an actual move is a different action; it explains the two-star limit before confirmation.
- The first clean win can unlock the copper bridge. Eight bridge finishes and eight couriers have separate progress thresholds. One successful limited-move Challenge also unlocks **Signal foil**, a switchable minted seal on finish postcards and live map tickets. Ordinary and assisted records are labelled separately. Old-edition records do not imply an unassisted win.
- Settings offer independent music and effects toggles and sliders; reduced motion; and English/Czech. Locale and preferences survive a normal reload. Keyboard navigation includes choice of socket and confirmation, focus restoration, modal focus containment, text-named icon buttons and an accessible textual courier manifest with station coordinates. No claim of a screen-reader user playtest.
- Stage height changes with portrait/landscape, insets and tutorial occupancy; physics retain square grid cells. Mobile has a manifest and reachable tools below the canvas. On short landscapes settings use two columns. Safe areas use native values and SDK insets.

## Original audio

The existing self-contained original 8-phrase Web Audio score and its score clock are retained. Sound does not download assets. The mix adds per-bus gains, scheduler shutdown when inaudible or suspended, and additional synthesized key, shutter, alighting footsteps, star, equipment, district and finale cues. Cues are synthesized from oscillators, short filtered noise bursts and independent envelopes, not recordings or imported samples. Synthesized music and effects require an initial user gesture. Pause/visibility/settings/portal callbacks manage the sound state. Human listening, audio route switches and real iOS interruption recovery still need a device check.

## Reproducible, measured checks

Set `QA_CHROME` to an installed Playwright-compatible Chromium binary. Run from the source root:

```sh
node tests/qa-audio.mjs
node tests/ux-v2-audio.mjs
node tests/ux-v2-browser.mjs
node tests/ux-v2-flow.mjs
# Optional, after a fresh offline build:
node tests/ux-v2-flow.mjs --file=build/standalone/Roofstep.html
```

- **116 actual Chromium component/layout cases:** 320x568 to 1920x1080, both languages at 360x640, 430x932 and 800x450, smaller landscapes, handset portrait/landscape, tablet, selected portal sizes. Production UI and Canvas with clearly identified synthetic states. No rendered DOM text below 11 CSS px, no horizontally overflowing page, no visible enabled DOM control smaller than 44x44 CSS px in the checked cases. Board/canvas destinations are covered separately in gameplay QA, not included in the DOM target count.
- First playable canvas in portrait at DPR 1: 360x423 at 360x640 including the instructional strip; 430x693 at 430x932. The layout uses the remaining viewport for route name, guide/manifest and controls. At 800x450, canvas 800x353.
- **10 simulated-ad-eligible layout cases:** real production UI, not an actual ad impression. EN+CS at 320x568, 360x640, 640x360, 800x450 and 1031x580. Purple optional video control below the full-width saffron Continue, distinct video-camera icon, Continue wider and taller in every case. At 360x640: approximately 299x50 vs 242x44 CSS px.
- **Production entry point, real browser inputs:** first-level tap, immediate unlocked copper reward, overlaid result with live canvas, next route with zero accidental moves, specific-hint confirmation, assisted cap after replay, clean restart, rules guide, Classic and Challenge atlas, completion of Challenge 1, earned Signal foil equip/unequip, Daily and Endless entry, workshop and passport, Czech language, two independently saved volume settings, reload. No external HTTP requests; no browser JS/console errors in the recorded run.
- **Real browser audio graph:** original seven and additional seven cues emitted nonzero PCM signals. In one run, fixed key cue peaks at 0/20/80 percent were 0, 0.00679 and 0.03140; the muted mix measured zero. Running, suspended, resumed and closed AudioContext states were observed. This is a waveform test, **not** audio output, loudness, fun, long-session fatigue or physical phone verification.
- Screenshots and machine-readable JSON: `evidence/ux/`. `component-*` uses explicitly constructed UI model state; `real-*` captures actual game state driven by inputs. These are not human gameplay results. No publication or upload is part of these scripts.

## Iterations following QA

Removed the old 10-stop counter; corrected Challenge progress independently of Classic, preserved assisted and old-edition records, and kept old campaign honours separate. Enlarged the short-landscape tip button and volume slider target to 44px, kept the modal in front of the HUD, stopped the live announcement from carrying an English phrase onto a Czech page, and changed result framing to retain the route mast instead of a blank band. A final audit checks the optional video CTA against normal continuation in both languages.

**Clean final offline HTML:** The same input walkthrough also passed against the standalone file loaded by a file URI (no HTTP server), including both locales, all four modes, actual Challenge win, minted foil, arm movement, records and reload. Five real screenshots and result JSON are under `evidence/ux/real-offline-*`. A separate final executable audio test, `node tests/ux-v2-release-audio.mjs`, observed no context before first input, running after a real keyboard move, suspended in Pause, resumed normally with both user toggles disabled. The browser's measured peak during the action was 0.1790 and 0 after user mute; no runtime errors or HTTP traffic. See `evidence/ux/final-offline-audio.json`. This still does not establish hardware or human listening results.
