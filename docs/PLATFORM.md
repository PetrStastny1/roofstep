# Integration notes · Roofstep

Source review: 26 December 2026. **Prepared for submission, not submitted, accepted, monetized or certified.** The offline HTML contains no SDK loader. Each portal distribution has its own entry page, local CSS/JS and a loader for that portal's official SDK **only**. No bundled third-party trackers, ad providers, external fonts, API keys, upload code, purchases or developer account credentials.

| Behavior | Standalone | Poki | CrazyGames |
| --- | --- | --- | --- |
| Initialization | No vendor code | SDK v2, await init | HTML5 SDK v3, await init; local/crazygames environment |
| Load boundary | No-op | gameLoadingFinished once | game.loadingStart → game.loadingStop |
| Playing | Local lifecycle | gameplayStart / gameplayStop | game.gameplayStart / game.gameplayStop |
| Progress storage | Browser storage, then RAM if denied | Browser storage after init; platform handles account cloud sync | SDK.data for guest and logged-in users; session RAM only if absent/disabled |
| Campaign milestone | Local | No custom tracking | game.reportGameCompletedPercentage |
| Ads | None | Optional rewarded cosmetic trial; modest transition placement | **Basic Launch by default: ads disabled**, no reward CTA. Explicit full build enables same native placements only after qualification |
| Pause / audio | Page visibility and game controls | SDK ad start/finish; result screen remains stable | Input blocked while requesting/showing; audio ducked only when ad starts. SDK master mute overrides in-game toggles |
| Analytics | None transmitted | SDK lifecycle only | SDK lifecycle and campaign percentage only |

**Lifecycle design.** Host-reported “playing” is idempotent and only true after loading has finished, while a game route is interactive. A menu, completed route or ad blocks progression; hiding the document stops play; returning must not override a user-opened pause menu. Ad requests serialize. Missing SDK, loader failure, rejection, ad blocker or unfilled requests must not award anything or make the puzzle unwinnable. Reward only follows a successful vendor result. The SDK controls ad duration; the game does not guess when an active advertisement has ended. The initialization limit is 6.5s for a stalled script and a separate 10s for initialization. An offline standalone opens without these waits.

**Storage.** Data is a versioned JSON progress document, bounded route journal and settings. There is no game backend or identity collection. On CrazyGames, select the appropriate **Progress Save** option in submission; using a parallel localStorage save would risk a stale overwrite on sign-in. Account behavior, cross-device restore and guest-to-account migration need preview tests with an authorized developer account. On Poki, account sync is platform-owned and uses ordinary browser storage; Roofstep does not send data to AUDS. In private browsing, a blocked store degrades to in-memory play. On a standalone file URL, persistence location/availability is browser-dependent.

**Prepare a release candidate**
1. Build with `node tools/build.mjs`. For an approved CrazyGames Full Launch only, rebuild using `node tools/build.mjs --crazygames-full`. This replaces local build outputs, does not contact a portal, and does not upload anything. The full flag is not an entitlement. The default CrazyGames archive is the Basic version.
2. ZIP each portal folder's **contents**, not the parent directory. Entry is `index.html` at archive root. Do not mix the two SDK loaders or include source/QA/marketing assets in either build.
3. Before any submission, confirm contractual rights for distribution on both portals. Poki generally offers web-exclusive partnerships, so receiving two ZIPs is not permission to release both everywhere. See [Poki's two deal types](https://developers.poki.com/guide/revenue-deal-types).
4. Only with the owner's explicit approval, use the platform's own private Preview/Inspector to check event order, first interaction, mute, real SDK/ad no-fill/success/error flows, mobile safe-area/orientation, and account persistence. Verify offer text/skip parity, preview artwork/cover rules for the final deal, and re-check official requirements immediately before upload. This project did not perform these account actions.

**Reference pages consulted** (official sources):
- [Poki HTML5 SDK: initialization, game loading, play and ads](https://developers.poki.com/guide/sdk-html5)
- [Poki quality and technical requirements](https://developers.poki.com/guide/requirements-quality) and [cloud gamesaves](https://developers.poki.com/guide/accounts)
- [CrazyGames HTML5 SDK v3](https://docs.crazygames.com/sdk/intro/), [game lifecycle, completion and master mute](https://docs.crazygames.com/sdk/game/), [data and the submission toggle](https://docs.crazygames.com/sdk/data/)
- [CrazyGames Basic/Full requirements](https://docs.crazygames.com/requirements/intro/), [video callback API](https://docs.crazygames.com/sdk/video-ads/), [ad placement, consent and failure requirements](https://docs.crazygames.com/requirements/ads/)

Cover review: [Poki square tile guidance](https://developers.poki.com/guide/game-thumbnail) and [CrazyGames cover/preview specifications](https://docs.crazygames.com/requirements/game-covers/). Static marketing images and a gameplay demonstration are not substitutes for platform acceptance.

**Evidence:** The portable Node tests mock the two SDKs; passing them is not proof of an actual ad impression, revenue, editorial acceptance or account sync. Browser integration checks intercept SDK script requests locally and exercise the real game with test doubles. Device emulation is not an iPhone, Android or native Safari test.
