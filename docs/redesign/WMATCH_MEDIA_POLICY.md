# WMatch web media policy

## Production priority

1. Verified WMatch application captures
2. Project-owned brand assets
3. Properly licensed assets with recorded attribution

The production landing uses only the first two categories.

## Prohibited usage

- Random movie-poster downloads
- Unlicensed actor or celebrity photography
- Re-created franchise artwork
- Generated lookalikes of known films
- Fabricated users, conversations, matches or compatibility values
- Temporary Figma MCP asset URLs
- Production hotlinks to third-party artwork

## Delivery rules

- Production assets live under `assets/wmatch/`.
- Raster images include intrinsic width and height in HTML.
- The real captures use their native 9:20 ratio and are clipped by the device frame.
- Source and license details are recorded in `docs/ASSET_LICENSES.md`.
- The TMDB disclaimer remains visible whenever the authentic Watch capture is presented.
