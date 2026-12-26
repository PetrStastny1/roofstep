# Roofstep 2.0 | Five-player first-session test
Status: protocol and observation sheets only. **Zero human participants tested by the development team.** No external outreach, recordings, email collection, or analytics transmission. Five beginners provide qualitative usability evidence, not a population retention or revenue estimate.

## Preparation
Use a clean/private browser context for each tester. Record build SHA, language, phone/tablet/desktop, CSS viewport and input type, but no name or persistent identifier. The observer sits quietly. Include portrait phones and mouse input; recruit people who have not seen Roofstep. Use the private 12-route playtest slice where supplied or a local copy with selected routes unlocked only for the second half. Keep the public distribution untouched.
1. Before speaking, open the first playable screen. Say only: “Try this game; stop whenever you like.” Do not explain sockets, passengers, arrows, stars, or hints.
2. Start a stopwatch at the first playable frame. Record action and first delivery separately, not page-load duration. Watch the second non-forced decision and whether players predict the pivot and courier destination.
3. At one minute do not prompt continuation. Observe the first retry, voluntary next level, first toggled switch, discovery of the second seat, progression reward, and pause/exit. Note if play was assisted. If a tester asks for help, log it before responding; an assisted session is not an unaided success.
4. Only after a natural break, offer a brief advanced sample from each later world, then ask what the signs meant, whether a wrong move felt reversible, and whether the two routes felt mechanically distinct.
5. The tester can stop anytime. Do not equate scripted completion with interest, or a request to stop with technical failure.

## One sheet per tester (P1–P5)
| Observation | Result / timestamp / exact action |
|---|---|
| Device, input, language, build SHA; previous puzzle experience | |
| First action / first successful delivery, seconds | |
| First evidence of recognizing fixed pin vs moving pin | |
| Understood second meaningful choice? What did they predict? | |
| 60-second mark: playing voluntarily / stopped / needed prompting | |
| Two riders understood? Confusion about endpoints or seats? | |
| First wrong turn; used undo, restart, route clue, or abandoned? | |
| Voluntary next route, retry, mode change; elapsed time | |
| Could identify next reward and which action unlocks it? | |
| Actual stopping point, reason in tester's words | |
| Would choose another session? Why? | |

Report medians plus all five raw observations. Separate a missed tap from a misunderstood rule. Investigate any recurring blocker seen in two or more sessions before launch. Have fresh humans assess fixes, not only the team. Measure multi-day return and commercial appeal only in a consented, portal-approved study; this five-player exercise cannot establish either.

## Physical device gate
Not tested on hardware unless documented separately with model, operating system, browser build, and capture date. On Safari/iPhone, Android/Chrome, Chromebook and tablet: run first 3 routes, rotate mid-swing and in menus, tap two adjacent markers, background during delivery/audio, return, mute/unmute, swipe around safe area, restart, undo, hint+undo+reload, replay vs main save. Test a blocked/private storage profile and low-bandwidth cold starts. Verify pointer hit regions, small text and lack of unintended scroll. Ads and SDK account transition must be retested in the portal's own test environment; never click live ads for testing.
