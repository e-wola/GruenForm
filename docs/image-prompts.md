# Image direction (all labelled "Symbolbild")

**Version 2, 2026-11-16.** The first set was generated with the model's default `quality: low` at `1k` and looked soft. Version 2 uses `gpt_image_2_6` with `quality: high`, `resolution: 2k`, `output_format: jpeg` (about 2.75 credits per image). The v1 PNGs are kept in `docs/raw_v1/` for rollback.
Sources live in `docs/raw/*.jpg`; `docs/prep_images.py` writes AVIF + WebP (480 / 800 / 1200 / 1600 px) to `site/img/photos/`, so quality goes up while the transferred bytes stay low.

Every prompt ends with the exact direction required by the brief:

> Authentic everyday photorealism, candid and unposed, natural ambient light appropriate to the setting, realistic skin texture and material texture, muted true-to-life colours, low contrast, subtle softness, slight phone-camera or real-camera imperfection, believable exposure, lived-in details, natural body language, ordinary real-life styling, imperfect composition, no glamour retouching, no beauty filter, no cinematic colour grading, no hyper-polished AI look.

| File | Where it is used | Scene (before the direction above) |
|---|---|---|
| hero | Home hero, Projekte (not on the same page twice) | Finished family garden behind a Bavarian suburban house, early summer morning, natural stone terrace with wooden table, lawn, perennial borders, hornbeam hedge (16:9) |
| gestaltung | Gartengestaltung page hero, home card | Curved gravel path through perennial beds with grasses, salvia, lavender; lawn, small tree |
| naturgarten | Gartengestaltung band, home gallery | Wildflower strip, native perennials, dry-stone edging, weathered bench |
| terrasse | Terrassen page hero, home card | Freshly laid granite paving, joint sand, plate compactor, boots and gloved hands |
| einfahrt | Terrassen band, home gallery | New driveway in grey concrete block paving, herringbone, edge stones |
| zaun | Zaun page hero, home card | Larch privacy fence with dry-stone wall and gate |
| metallzaun | Zaun band, home gallery | Anthracite double-rod mesh fence with clematis, lawn, mixed hedge |
| rasen | Rasen page hero, home card | Fresh lawn with pop-up sprinkler, turf seams, mulched shrub bed |
| staudenbeet | Rasen band, home gallery | New perennial bed in bark mulch with drip hose, trowel, watering can |
| pflege | Gartenpflege page hero, home card | Gardener trimming a beech hedge from behind, face not visible |
| rasenpflege | Gartenpflege band, home gallery | Neat lawn with mowing stripes and sharp bed edges, mower at the side |
| team | Über uns hero, home "Arbeitsweise" | Two landscapers seen from behind carrying young perennials, faces not visible |
| vorher | Before/after slider (home, Projekte) | Tired back garden: patchy lawn, bare soil, chain-link fence, worn concrete slab |
| nachher | Before/after slider | Edit of `vorher`, same camera position: larch fence, granite terrace, lawn, beds, gravel path |

Rule: no image appears twice on the same page. No fake team, no customer faces, no readable signage or brand names. Replace with real project photos as soon as they exist.
