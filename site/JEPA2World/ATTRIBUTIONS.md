# Assets, Citations & Attribution

Last updated: 2026-07-30

This page is a static academic explainer. Bibliographic metadata lives in `sources/references.json`; research wording notes live in `sources/research-notes.md`.

## Original site materials

Unless an asset entry below says otherwise, the following are original materials created specifically for the JEPA2World homepage:

- HTML/CSS/JavaScript layout and interactions;
- code-native diagrams made with HTML, CSS, SVG, or Canvas;
- comparison tables, timelines, labels, legends, and explanatory text;
- original schematic redraws that express general ideas without tracing a source figure;
- any generated image explicitly recorded in the asset ledger below.

Original diagrams should be captioned **“Original diagram by JEPA2World”**. When a diagram is based on the technical description of one or more papers, its caption should also cite those papers even if no copyrighted artwork was copied.

## Rules for external paper figures

No external figure may be added merely because its PDF is publicly downloadable.

Before adding a screenshot, crop, or figure extracted from a paper:

1. Check the license on the exact paper version or publisher page.
2. Confirm that the license covers the figure; third-party panels may be excluded.
3. Save the asset locally under `assets/figures/`.
4. Add a row to the ledger below.
5. Put a visible caption near the figure with paper title, authors, figure number, source link, license, and modification status.
6. If permission is unclear, do not use the image. Create a new conceptual diagram instead.

Suggested caption:

> Adapted from Author et al., “Paper title,” Fig. N, YEAR, [source](URL), LICENSE. Cropped and annotated; no data values changed.

An adaptation must not reproduce the original composition more closely than the license permits. A new color palette alone does not make a traced figure original.

## Rules for project-page media

Videos, GIFs, screenshots, logos, and images displayed on institutional project pages are not automatically reusable. A paper's open license, a code repository's software license, and a model weight license are separate from the webpage media license.

For Meta, Google DeepMind, OpenAI, NVIDIA, Wayve, journal, and conference assets:

- link to the original page when reuse permission is unclear;
- do not hotlink production assets;
- do not copy branding or logos as decoration;
- prefer a locally authored schematic or an accessible text summary.

## AI-generated images

If `gpt-image-2` / the built-in image generation tool is used, the final selected image must be copied into this project, normally under `assets/images/`. Its ledger row must record:

- tool/model path;
- date generated;
- final prompt or a link to a local prompt record;
- whether reference images were supplied;
- all post-processing;
- confirmation that no paper figure was supplied as a style-composition template.

Generated images must not contain fabricated paper screenshots, fake benchmark plots, fake citations, institutional logos, or text presented as a scientific measurement. Scientific architecture and quantitative diagrams should remain code-native and source-verifiable.

## Fonts and icons

For every bundled font or icon set, store its license file alongside the asset or under `assets/licenses/`. System font fallbacks require no bundled license file. Do not copy icon SVGs from unrelated websites without confirming their license.

## Asset ledger

Add one row for every nontrivial raster image, external figure, font, icon set, or third-party media asset.

| Local path | Kind | Creator / source | License | Modifications | Notes |
|---|---|---|---|---|---|
| `assets/images/hero-jepa-world.jpg` | AI-generated hero illustration | OpenAI built-in image generation (`gpt-image-2` / imagegen), generated 2026-07-30 | Generated for this project | Generated as PNG, then converted to 1717×916 JPEG with macOS `sips`; no crop or compositing | No reference image supplied. Prompt saved in `sources/hero-image-prompt.md`. No paper figure or project artwork was used as a style/composition template. |
| `assets/figures/world-models-vmc-overview.png` | External academic project illustration | David Ha & Jürgen Schmidhuber, [World Models](https://worldmodels.github.io/), source asset `world_model_overview.svg` | [CC BY 4.0](https://worldmodels.github.io/#reuse) | Converted from the official SVG to PNG; no content changes | Displayed in the Past section with visible attribution. |
| `assets/figures/world-models-agent-loop.png` | External academic project illustration | David Ha & Jürgen Schmidhuber, [World Models](https://worldmodels.github.io/), source asset `world_model_schematic.svg` | [CC BY 4.0](https://worldmodels.github.io/#reuse) | Converted from the official SVG to PNG; no content changes | Retained locally as a supporting source asset; not currently displayed. |
| `assets/figures/world-models-conv-vae.png` | External academic project illustration | David Ha & Jürgen Schmidhuber, [World Models](https://worldmodels.github.io/), source asset `conv_vae_label.svg` | [CC BY 4.0](https://worldmodels.github.io/#reuse) | Converted from the official SVG to PNG; no content changes | Retained locally as a supporting source asset; not currently displayed. |

## Reference-specific notes

- **World Models (Ha & Schmidhuber):** the project page states that most diagrams and text are CC BY 4.0, with possible exceptions. Verify the exact asset and include attribution.
- **DreamerV3 Nature article:** the article is CC BY 4.0; inspect figure credits for third-party exclusions.
- **OpenReview CC BY papers:** use the license shown on the current forum record and attribute adaptations.
- **arXiv papers:** arXiv access alone does not establish a uniform reuse license. Check the license field for the exact version.
- **Institutional research announcements:** treat media as citation-only unless explicit reuse terms are available.

## Accessibility and integrity

- Every informative image requires meaningful alt text.
- Captions must distinguish a source figure, an adaptation, a qualitative example, and an original conceptual illustration.
- Do not encode quantitative conclusions only through color.
- Do not remove legends, qualifiers, confidence intervals, or limitation text when cropping a figure.
- Do not label a generated or redrawn illustration as experimental evidence.

## Removal or correction

If an attribution or license is uncertain, remove the local asset and replace it with a textual citation or original schematic until its status is resolved. Corrections should update both the visible caption and this ledger.
