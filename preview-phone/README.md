# Phone storyboard preview

Prototype covers the opening, two-color lineup, and benefits. The camera section and collection remain static pending their own animation pass.

## Motion

- Hero: original 240-frame orbit encoded as an eight-second H.264 loop. Browser video playback replaces per-frame JavaScript decoding.
- Scroll captures the current video pose and returns to the rear pose along the shortest arc.
- First heading leaves; silver moves into its lineup position; opaque graphite enters; only then do the lineup title and labels appear.
- The lineup holds. Its copy disappears, graphite exits, and only after that does silver move and turn toward its screen.
- Benefits appear after the front pose is established. Scroll moves through a limited 36-degree arc (frames 108–132), keeping the display visible.
- The same pure timeline runs in reverse. No wheel interception or timed scroll lock.

## Inertial input protection

`scroll-motion.mjs` separates the latest native scroll position from displayed scene progress. Speed is limited to 0.55 progress units/second, acceleration to 3 units/second²; the opening handoff and the screen turn have lower speed limits. A new direction brakes the current movement instead of appending wheel events to a queue. Integration uses 1/240-second substeps and caps a scheduling gap at 50ms, avoiding a large visual jump after a stalled frame.

The deterministic 60Hz test settles a full 0→1 impulse in approximately 2.83 seconds. This is a simulation result, not a real-device frame-rate guarantee. Native document scroll remains unrestricted: if the visitor skips past the whole narrative, the page is not held hostage to replay every scene. Rendering pauses when offscreen and resumes toward the latest position on return.

## Loading

The first scene starts immediately with its poster and native video; it does not await the graphite image or frame decoding. No bulk orbit preload runs. Only the current frame and a small directional neighbourhood are requested, with two concurrent decoders. Obsolete requests are aborted after a scroll jump. Network requests have a four-second timeout and two attempts, with one bounded cache recovery retry. A rejected request is removed rather than permanently cached. The last rendered image stays visible; before a first decoded frame, the appropriate rear/front still provides a fallback.

The decoded cache is limited to 12 frames (36 MiB of RGBA pixels), including the pinned rear pose. During hero playback, JavaScript does not run a continuous layout/paint loop. The browser plays the video independently. Camera and collection images load within 400px of the viewport, with noscript alternatives. Reduced motion, compact landscape, and Save Data retain the static layout.

## Verification

Run `node --test timeline.test.mjs frame-cache.test.mjs asset-loader.test.mjs scroll-motion.test.mjs`. Tests cover mutually exclusive headings, a stationary lineup, sequential object departure, the screen-facing arc, reversible handoff, and bounded frame cache behaviour.

`source/encode-hero.py` reproduces the hero from the original local orbit PNGs. Set MERIDIAM_FFMPEG to the ffmpeg executable. The background includes a small YUV conversion compensation, checked against the page in the browser.

