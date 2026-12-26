# Roofstep 2.0 — visual provenance / původ grafiky

**Disclosure intended for portal forms:** Generative AI was used in producing the game code, vector artwork, and original promotional illustrations. Three generated press-art PNG masters are included below. The game itself draws the city, figures, symbols, and bridge using original Canvas paths and local SVG/UI. The promotional illustrations are *key art*, not screenshots or evidence of live gameplay. Real gameplay screenshots and video are separate. No externally sourced character, commercial font file, stock illustration, or reference to another game's art was used for these covers.

**Česky:** Při tvorbě kódu, vektorové grafiky a propagačních ilustrací byla použita generativní AI. Herní scéna se skutečně vykresluje v prohlížeči. Ilustrace pro obálky nejsou vydávány za snímky hry. Vývojář musí sám potvrdit oprávnění k původnímu repozitáři a vyplnit pravdivé údaje o držiteli práv. Tento soupis nepředstavuje právní posudek, záruku výlučných práv ani souhlas herního portálu.

## Working inventory

| Source / export | Origin, edits and resolution |
|---|---|
| `src/render.mjs` | Based on the existing user-designated Roofstep renderer. Updated by the project's AI art director: daylight palettes, original six-district skylines, terrain, architecture, animated foregrounds/ambient movement, square-camera math, bridges, couriers, readable signs, restoration and celebration. Every scene is procedurally painted by Canvas 2D; no embedded render bitmaps or web requests. |
| `Roofstep-Icon.svg`, `.png` | Base icon from the user's Roofstep repository. Reworked to match daylight Mediterranean buildings: sea, sun, mountain silhouettes, lighthouse, terracotta roofs, shutters, bridge & courier. SVG geometry only, no font. |
| `Roofstep-Logo.svg`, `.png` | Original newly drawn enamel plate with pivot badge and custom outlined geometric ROOFSTEP lettering. No embedded font or dependency. SVG is the editable master; PNG retains transparency. |
| `harbor-swing-source.png` | Generated for this project by the first-party OpenAI image tool. Art direction: full-bleed Mediterranean toy workshop; two brass pivot pins, saffron swing bridge, small postal courier in teal with coral scarf, letter, bougainvillea, lighthouse; gouache and colored-pencil texture, strong silhouettes. Requested no text, brands, artist names, or third-party references. |
| `alpine-post-source.png` | Separate original generated illustration for Poki B. Winter Alpine roofs, bright postal courier and golden bridge, cable gondolas, icy blue shadows and crisp contrasting red scarf. No third-party image used as reference. |
| `harbor-vertical-source.png` | Generated portrait recomposition using the project's own `harbor-swing-source.png` as reference, not another creator's image. Same game & bridge, higher viewpoint, full composition recomposed for the portrait cover rather than cutting off the bridge pins. |
| Portal-ready JPEGs | Deterministic RGB sRGB-style exports from above local masters, visually selected framing, high-quality resampling, no text or baked-in corner treatment. Dimensions, bytes and SHA-256 per file: `cover-manifest.json`. |

## Reproduction
From project root, `python3 tools/covers-v2.py` (Pillow) regenerates every press cover offline. `node tools/raster-brand-v2.cjs` (Playwright/Chromium) generates brand PNGs. `tools/art-review-v2.cjs` captures actual gameplay from the offline build and drives a real first move; it is **not** a promotional illustrator. Runtime does not depend on Pillow, Playwright, SVG-to-PNG tooling or an AI service.

No portal submission, developer agreement, ownership claim, trademark clearance, human art approval, or AI exception has been signed or obtained by this work. Owner should review the original source rights and applicable portal rules. No third-party illustration licences or model training files are bundled. Do not list a human hand-balancer or physical device test without evidence.
