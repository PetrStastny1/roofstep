# Roofstep: dispatch interface and sound

## Interface

The sign at the depot gives a direct first departure. Its other tickets open the campaign atlas, the daily UTC dispatch or an endless shift. The skyline on the home screen advances to the highest unlocked district. The animated sign, bridge illustration, six landmarks, finish samples, ticket pictograms and crew badges are drawn from original SVG/CSS geometry, without external images, font requests or icon libraries.

The district atlas is a ten-station switchback. Completed runs add stars, illuminate windows in the district and open the next station. Only the unlocked stops are interactive; locked districts may still be inspected. There are six distinct landmarks: clock tower, market canopies, foundry stacks, dock crane, glass arcade and illuminated aurora towers.

The board remains mounted during all interface changes. Its header shows the route, moves and shortest solution length. The bottom rail has undo, restart, hint, deliveries and the two seats. Stamp colours **and** silhouettes encode the riders, so colour is not the only signal. The first route demonstrates a delivery in one swing. On any route, Pause → Route guide gives its rider manifest and explains only the mechanics present on that board. Returning from the guide doesn't reset the puzzle.

The workshop displays all four bridge finishes and four courier variants, their unlock requirements and the selected items. The service record includes six named achievements, stars, campaign progress, deliveries, endless best and recent completed daily results. Locale changes apply immediately. Settings offer separate music/effects and reduced motion. Modal dialogs trap Tab, guide Escape returns to Pause, and buttons have keyboard focus rings. The receipt always offers an ordinary non-ad continuation. A portal-enabled optional finish preview is separate; if unavailable it is omitted.

## Original audio

The complete soundtrack is synthesized locally by Web Audio after an actual user gesture. There is no sample fetch, generated audio service, audio file download, licence dependency or autoplay permission request. The score is **Foundry Lullaby**, an original eight-phrase instrumental loop: 128 eighth notes, 76 BPM, approximately 50.53 seconds. A felt-bell attack and inharmonic metallic upper partials sit over a soft bass note, slow sine-tone chord swells, and occasional low-level, filtered rooftop air. Voices decay across the loop boundary; a scheduled gain envelope prevents hard cuts within ordinary playback. Quiet sustained passages are deliberate.

Wheel movement uses band-limited noise and a rising axle tone. The lock layers a short body knock, a metal tap and a high contact transient. Boarding alternates two footsteps and a bell; delivery, win, reverse and invalid-input sounds have distinct envelopes and pitches. Music and effects have separate gain buses feeding a compressor. Hidden/paused play suspends the audio context; portal mute is handled by the adapter/controller. There is a quiet-state fallback on browsers without Web Audio.

## Tested in the actual game

- Chromium 158.0.8127.0 (headless Linux, rendered DOM and Canvas). Three viewport configurations: 907×510 mouse, 360×640 touch emulation and 640×360 landscape mouse. No physical phone is implied.
- 79 actual UI button events in a focused verification pass: locale, settings, all six districts, daily, pause/guide/back/resume, workshop/equip, records and navigation. Zero captured page or console errors. Actual board bounding rectangles: 907×385, 360×515 and 640×272 respectively. Hints and menus were not permanently mounted over the playing area.
- An analyser attached after the real browser compressor reported a peak amplitude of 0.055008 during score playback at 44,100 Hz. The context reported suspended during Pause; sample peak was 0 after muting both buses and resuming. These are digital signal measurements, not listening tests on device speakers.
- Three UX iterations: initial real screenshots and dispatch/atlas checks; stronger wordmark, district-specific landmarks, illuminated switchback selection and responsive recheck; QA's finding that advanced Daily signs were unexplained led to a real, fully localized contextual guide. Independent QA re-opened and dismissed the guide in the running Daily on 360×640, without losing the route.
- The independent QA report covers solver/rules, progression/reload, adapter behavior and the remaining browser flows. Actual SDK production ads, subjective music preference, hearing-device behavior, human fun/retention and physical handset ergonomics are not validated by these automated checks.
- Separate Chromium Web Audio analyser assay, music disabled and seven effects triggered as independent events: sampled peak amplitudes move 0.07485, lock 0.15810, board 0.06650, deliver 0.08936, win 0.10316, undo 0.08005 and error 0.08291. This confirms signal generation during the sampled windows, not a proof of clipping immunity in every simultaneous mix.
