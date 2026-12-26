# Roofstep • Atelier of Small Machines
## Authorship and build
The game board, courier designs, skyline landmarks, roof machinery, ticket stamps, bridge liveries, scenery and particles in `src/render.mjs` are original project-native Canvas 2D vector artwork. There are no purchased, sampled or downloaded raster textures, portraits, models, typefaces, icon packs or external image requests in this renderer. Draw commands are bundled with each build, including the offline file. There are no third-party art credits for the renderer. The separate UI, wordmark and marketing sources are included with the project.

## Visual language
A working brass socket is distinct from a courier's destination. Mint outlines with four directional ticks mean the bridge can land here; ivory-gold marks show a suggested move. A dotted quarter-circle shows the swing around the opposite bearing. Each courier and delivery pennant carries the **same geometric ticket stamp** as well as a matching color. Occupied bearings never look like available landing dots. The invariant is a rigid bridge rotating in the unprojected grid; the vertical coordinate is projected by 0.82 to show front facades without breaking reachability.

| Ward | Palette and skylines | Roof signature |
| --- | --- | --- |
| Lamplight Row | Slate, warm brass; municipal belfry and mail airship | Folded zinc mansards, chimney pots, dormers and ridges |
| Copper Market | Verdigris, coral copper; clustered copper domes | Striped market awnings, copper bulb vents, diamond edging |
| Foundry Locks | Ember orange, soot, iron; multi-flue foundry | Rain-dark railway steel, glowing furnace louvers, stack bands and gears |
| Windward Docks | Sea blue, teak; dockyard cranes and harbor mailship | Plank seams, tied cleats, triangular jib hoists and signal flags |
| Clockglass Arcade | Mauve, opal, gilt; narrow Gothic clock tower | Glazed roof lanterns and engraved clock dials |
| Aurora Works | Polar navy, sea glass, porcelain; aurora and coil masts | Insulated bus bars, electric relays and glass housings |

Lighted townhouses, drainpipes, masonry quoins and a low tram viaduct connect the roofs to the streets below. Courier scarfs, chimney smoke, window illumination, the socket pulse, sparks and delivery confetti use the simulation's presentation clock. Destination windows light after deliveries. The reduced-motion setting disables particles and smoke, holds decorative cycles still, and bypasses the visible bridge swing. The canvas retains CSS-based hit testing through rotation and high-DPI scaling. Clicking either a highlighted roof or its ticket pennant is accepted.

## Visual checks actually performed during development
* Rendered actual campaign routes 01, 15, 36 and 54 in local headless Chromium 158, including a 360-pixel-wide viewport. A direct scan of legal target centers/areas found each available target. Captured and inspected the resulting raster frames.
* First review prompted deeper building facades, courier emblems and larger scale, A/B switch tags, and more distinct architectural silhouettes. Second review prompted material-specific roof trim, original distant mail aircraft, clearer smoke and window light. Third review added street foundations, low tram viaduct, lamps, paving and signplate hit-testing.
* In the integrated local game, tapped the **destination pennant above the roof** on First Light at an emulated 360 × 640, observed the result screen, advanced to route 02, and rotated to 907 × 510 with no captured page or console error. This is Chromium emulation, not an actual phone.
* Independent QA, release screenshots, performance measurements and limitations are documented separately. Illustration tests don't certify an iOS/Android GPU or commercial conversion.
