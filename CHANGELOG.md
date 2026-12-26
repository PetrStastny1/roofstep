# Roofstep 2.1 — Player-feedback patch

- Correct daylight sun-glow transparency; larger and clearer rooftop rule markers.
- Rebalance Sunpier around earlier route decisions.
- Keep the completed bridge and celebration visible before the full receipt.
- Replace administrative phrases with plain player-facing English and Czech.
- Preserve progress while isolating previous-route records for changed layouts.

See [2.1 patch notes and test evidence](docs/RELEASE-2.1.md).

---

# Roofstep 2.0 — Changes from v1

Baseline: `379f288439c1f09fd77dea02adb8e56910fcd927`, 60 campaign routes. The repository and original public site were not edited.

## Gameplay, progress and design
- Route atlas expanded and rebalanced around six distinct districts, meaningful tradeoffs and actual puzzle planning. All counts derive from campaign data. Explicitly verified path witnesses, seeded robot comparisons and reachable-state analysis accompany the atlas.
- Repeatable toggle interlocks and complementary doors alongside the original delivery gates, one-way anchors, timed anchors and permanent switches. Two persistent bridge ends, 90° turns and automatic boarding/delivery retained. Proof-based dead-end recovery never treats a search budget as failure.
- Classic, budgeted Challenge, deterministic UTC Daily, and scored energy-limited Endless. Clean vs assisted records, irreversible hint flag until restart, separate replay slot, cosmetic and achievement progression, safe versioned migration.
- Live result overlay over the city scene rather than interrupting the arrival animation. First playable route opens for a new player without a menu click; contextual onboarding, bilingual mobile-first controls and audio volume.

## Delivery
- Square physical board geometry, brighter six-world miniature city and larger roof symbols; original vector artwork and actual rendered-game captures.
- Isolated platform bundles and local checks for Poki, CrazyGames Basic/Full, itch.io, generic web and GameDistribution configuration/test-only. No application deployment or portal submission.

See current QA report for measured results and specific limitations; archived v1 results are not passed off as v2 tests.
