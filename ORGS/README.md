# GitHub organization avatars

Square identity assets for the Reachieve LLC (`re8ch`) GitHub enterprise. The
enterprise organization directory was checked on 2026-09-28: 28 organizations,
24 with GitHub's default identicon, and four with existing custom avatars.
This directory contains the 24 missing avatars. Existing custom avatars for
`re8ch`, `advanced-fabrics`, `among-clusters`, and `public-edge` are retained.

The approved Bifurcate avatar mirrors `PRODUCTS/bifurcate` and is excluded from the generator.

Each other `avatar.svg` is the editable source; `avatar.png` is its 512 × 512 GitHub
upload render. The marks use the RE8CH palette and stay legible in GitHub's
small circular display. Run `python ORGS/generate-avatars.py` to regenerate the
18 avatars derived from product marks or simple SVG geometry. The five RE8CH
platform avatars are hand-authored SVG sources.

The three duplicate-name candidates remain distinct organizations:

| Candidate | Related populated organization | Visual distinction |
| --- | --- | --- |
| `jjk-live-app` | `jjklive` | Yellow dashed ring and dot |
| `lizhang-accounting` | `lizhang-ledger` | Yellow dashed ring and dot |
| `motor-muscle-lab` | `motor-muscle-sim` | Yellow dashed ring and dot |

The ring denotes a related, separately administered organization; it does not
imply that the two organizations or their repositories have been merged.

## GitHub originals used for web identity

For aesthete-robotics, anycam-app, anysiteonearth, pillars-infra and strata-silica,
the GitHub organization avatar PNG is the source. Replace it here first, then run
`npm run icons:products -- --product=<slug>` for aesthete, anycam, anysiteonearth,
pillars-cloud or strata-silica. The SVG compatibility files embed PNGs to preserve
the original illustrations. Anycam reverses its monochrome ink on dark surfaces.
