# Strata Silica Icon

Product mark for **Strata Silica** (the storage product; "Strata Silica" is a
codename and may change, the folder name follows it).

## Design Direction

The mark is drawn from the product's own 3D strata cross-section on
image.re8ch.com, not from a generic storage symbol:

- Three columns are three artifacts; each horizontal band is a layer blob.
- The wide teal band at the bottom spans all three columns: one blob shared by
  every artifact and stored once. The cyan band is a blob shared by two; slate
  blocks are layers owned by one artifact.
- The violet block on top is the latest release bundle.
- The dim row behind is the previous version (time is the third axis).
- The blue slab underneath is the storage foundation (blob store on CephFS).

The palette matches the site's 3D view: teal `#2dd4bf`, cyan `#0891b2`, slate
`#475569`, violet `#818cf8`, foundation blue `#1d4ed8`, stage `#0b1220`.

## Files

- `SVG/icon.svg` - primary mark on the dark stage tile.
- `SVG/icon-no-edge.svg` - transparent background, no keyline.
- `SVG/icon-invert.svg` - light tile for light surfaces.
- `SVG/icon-gray.svg` - grayscale.
- `PNG/icon.png`, `PNG/icon-*.png` - 512 px renders of the SVGs.
- `PNG/icon-64.png` - 64 px render of `SVG/icon.svg` (used by the navigator).
- `source/generate-icon.mjs` - generator; `node source/generate-icon.mjs <out-dir>`
  writes `<out-dir>/SVG/*.svg`. Edit the box layout there and re-render.
- `source/preview.png` - variants on light and dark, plus 16-64 px sizes.

## Public URLs

```text
https://brand-assets.re8ch.com/PRODUCTS/strata-silica/SVG/icon.svg
https://brand-assets.re8ch.com/PRODUCTS/strata-silica/PNG/icon.png
https://zh-brand-assets.re8ch.com/PRODUCTS/strata-silica/SVG/icon.svg
https://zh-brand-assets.re8ch.com/PRODUCTS/strata-silica/PNG/icon.png
```
