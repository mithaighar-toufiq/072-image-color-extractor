# #072 — Image Color Extractor (Intermediate)

Extract the dominant color palette from any image — entirely on-device, in one HTML file.

## Features
- Upload via file picker or drag-and-drop (images only, 25 MB limit, clear errors), plus a **built-in sample image** generated on a canvas so you can try it instantly (labelled as generated, not a photo).
- **Real canvas extraction**: the image is downscaled to ≤160 px, pixels are bucketed into 4-bit-per-channel color cubes, each bucket's true average color is computed, transparent pixels are skipped, and colors are ranked by share of the image.
- Palette size slider (3–12 colors); each swatch shows HEX, RGB, HSL and percentage of the image.
- Click a swatch to copy its HEX (with a graceful fallback if the clipboard API is unavailable).
- Export: copy all HEX values, download the palette as JSON, or copy ready-made CSS variables.
- The last palette's HEX list is kept in `localStorage`; the image itself is never stored or uploaded.

## How to run
Open `index.html` in any modern browser (`file://` works). No server, build step or internet needed.

## Tech
Single self-contained HTML file, inline CSS + vanilla JavaScript, Canvas 2D `getImageData`. No CDN, external assets or APIs.

## Honest limits
- Bucket-averaging is a simple quantizer — close colors can merge and rare-but-important accent colors may rank low. It is not k-means or median-cut.
- Downscaling to 160 px means tiny details barely influence the palette.
- Percentages are of sampled pixels, not a perceptual measure.

Built by MITHAIGHAR TOUFIQ
