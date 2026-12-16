# Phone storyboard preview

Prototype covers the opening, two-color lineup, and benefits. The camera section and collection remain static pending their own animation pass.

## Motion

- Hero: original 240-frame orbit encoded as an eight-second H.264 loop. Browser video playback replaces per-frame JavaScript decoding.
- Scroll captures the current video pose and returns to the rear pose along the shortest arc.
- First heading leaves; silver moves into its lineup position; opaque graphite enters; only then do the lineup title and labels appear.
- The lineup holds. Its copy disappears, graphite exits, and only after that does silver move and turn toward its screen.
- Benefits appear after the front pose is established. Scroll moves through a limited 36-degree arc (frames 108–132), keeping the display visible.
- The same pure timeline runs in reverse. No wheel interception or timed scroll lock.

## Loading

The initial interaction requires only the rear frame and graphite still. The hero streams separately. Three low-concurrency workers warm frames 0–132; other poses are fetched on demand for the opening handoff. At most 20 decoded frames are kept; frame zero remains pinned. Reduced motion, compact landscape, and Save Data retain the static layout.

## Verification

Run `node --test timeline.test.mjs frame-cache.test.mjs`. Tests cover mutually exclusive headings, a stationary lineup, sequential object departure, the screen-facing arc, reversible handoff, and bounded frame cache behaviour.

`source/encode-hero.py` reproduces the hero from the original local orbit PNGs. Set MERIDIAM_FFMPEG to the ffmpeg executable. The background includes a small YUV conversion compensation, checked against the page in the browser.

