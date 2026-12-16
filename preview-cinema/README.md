# Connected cinematic scenes

Separate prototype at `/preview-cinema/`. Existing storefront and earlier prototypes are preserved.

## One authored timeline

- 0–0.7 s: silver and graphite lineup.
- 0.7–2.6 s: graphite exits while silver moves to the benefits composition.
- 1–6.2 s: a full 360° physical turn, with a centered pivot and fixed studio lighting.
- 1.6–6.95 s: heading and three successive benefits follow the same media timeline.
- 6.9–9.5 s: the same phone moves left while the Blender camera dollies towards its camera block. Mobile uses its own camera framing.
- 6.7–9.45 s: a short bridge heading stays above the moving product on desktop.
- 9.05–9.7 s: camera copy appears after the phone clears its area (8–8.65 s on mobile, where copy is above the product).
- 9.5–12 s: hold the camera composition for reading.

`source/scene.py` creates actual Blender animation for both products and the camera. Local `.blend` files preserve the animation. Product geometry and artwork are original project assets; no borrowed device renders. Transparent Cycles frames are composited onto the page background when encoding. Identical held frames are reused, moving frames are rendered at 30 fps.

## Playback

Native scroll maps to one latest target; `advance.mjs` bounds visual motion to 6 film seconds per real second, with soft braking. At most one media seek is in flight. No gesture queue, wheel interception or scene-snapping. HTML copy follows displayed media time, including reverse travel. “Посмотреть историю” plays the exact same composition independently of input.

Desktop and mobile use separate short-GOP H.264 videos (one keyframe every four frames, no B frames). Only the relevant layout is requested. Resolution and 30 fps are preserved. Current videos: desktop 1,262,387 bytes; mobile 947,406 bytes. Original all-intra files remain available for rollback but are not requested by the page. An inline HTML bootstrap requests the selected video before the module executes; module initialization reuses that request and checks readyState in case readiness events already fired. The poster and a real loading status are visible before video readiness. Reduced motion removes the long scroll spacer; playback remains available on explicit request.

A fast gesture intentionally allows a short catch-up. Native page navigation can still skip the entire pinned section; this prototype does not lock users inside the story. Actual trackpad feel and frame pacing must be checked on the target device; unit checks alone do not establish smoothness.

## Reproduce

Run Blender with `source/scene.py`, or `python3 source/render_all.py`; then `python3 source/encode.py`. Blender executable and ffmpeg path can be adapted to the host. Run `node source/check-motion.mjs` for controller invariants.
