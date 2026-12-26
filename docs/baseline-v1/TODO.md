# Roofstep — remaining release gates

This is a full local release candidate (60 campaign routes, deterministic Daily and Endless, progression, original graphics/audio, packaged standalone and portal-specific builds), not an accepted or published portal title.

## Required before real commercial launch

- **Physical devices:** iPhone/iPad Safari and Android Chrome on representative hardware. Verify touch comfort, high-DPI rendering, rotation, interrupt/resume, low battery, audio unlock, save reload, and real-device thermal behavior. Automated Linux Chromium touch emulation is not a physical-device test.
- **Additional browsers:** physical Safari/WebKit and Firefox smoke and rendering parity. Desktop Chromium was tested; other engines have not been independently certified here.
- **Performance:** measure actual device frame pacing on the late dense board, with audio on and typical CPU/GPU load. Three fresh isolated Linux Chromium processes measured 60.00 FPS (134 intervals each, maximum 16.8 ms), but earlier software-rendered runs had isolated 4–6.1 s gaps. No stable 60 FPS guarantee on real hardware. Profile and adjust DPR/ambient effects only with device evidence; reduced motion is already available.
- **Human playtest:** at least 12 uncoached new players (6 touch, 6 mouse), first delivery in 20 s for 10/12, 8/12 can explain mistakes, 7/12 voluntarily start another route. These are internal validation goals, not measured retention or portal requirements. Observe whether players intentionally carry two riders rather than spam sockets. No human test or real revenue/retention data exists yet.
- **Portal Preview/Inspector:** verify live Poki and CrazyGames SDK/account storage, ad no-fill/reward success/cancel, mute, page visibility, mobile iframe and analytics/lifecycle settings. The current packages use the official SDK entry points, tested only against local doubles and unavailable-SDK fallback. CrazyGames build defaults to Basic Launch with ads off; use the Full flag only after actual eligibility. The owner's consent is required before upload/submission.
- **Publishing agreement:** choose portal order after reviewing Poki's potential web exclusivity and CrazyGames account slot availability. Two compatible builds do not imply simultaneous publication rights. Verify final title/branding for clearance, thumbnails and videos against submission guidance and platform editorial feedback.

## Mechanic and scope notes

The bridge can pivot around either pin on a legal quarter-turn, chosen by the clicked target; a given pin may be reused. It is not a forced A/B/A/B sequence. This matches the earlier target-selection concept and is essential to the current certified atlas. If a stricter turn alternation is desired, that is a rule redesign and requires re-solving/rebalancing the entire campaign.

Campaign progression does not lock a player behind advertising or three-star perfection. Daily is based on the UTC date; no login or third-party custom analytics. The initial prototype was verified by solver and independent automated input and visual critiques; the subjective fun/retention claim is deliberately not treated as proven.

No portal account, purchase, paid API, third-party send, publication or external asset upload was performed. Local Chromium and software tooling were obtained as free test dependencies. See QA-Report.md for actual evidence.
