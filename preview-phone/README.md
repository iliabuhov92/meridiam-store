# Meridiam Phone — approved storyboard, first three scenes

Scope of this revision: autoplay hero → two-colour lineup → scroll-controlled benefits. Camera and catalogue below remain static pending the next storyboard stage. Main store files are not changed.

## Choreography

One original Blender model, constant central pivot, camera and lens. 240 rendered poses make a complete 360° turn. The hero plays at 30 poses/sec (8-second revolution). On first scroll, the currently displayed pose is captured. The first 7.5% of the scroll span finishes its forward turn to the rear lineup pose; the remaining span drives the existing composition. There is no timed docking wait. Reverse scrolling retraces the turn and resumes autoplay from the captured pose. No wheel/touch interception, scroll locking or synthetic page scrolling.

The native sticky stage occupies 700svh. The rendered narrative progress follows native scroll with a time-based 90ms response. Within the remaining story span, the first 18% introduces the matching graphite pose; 18–34% holds the two colours; 34–48% removes graphite and turns silver to the screen; 48–100% performs another complete turn while four benefits appear. Reverse scrolling retraces the same composition. Mobile puts copy above the product and shows one benefit at a time.

## Assets

`source/render-orbit.py`: Cycles, 768×1024, 32 samples, denoised, alpha. The camera is fitted against every fifth pose before rendering, using a constant lens thereafter. `assets/meridiam-screen.png` is a mobile screenshot of the user's public Meridiam website, captured on 15.12.2026. Corrected UV orientation preserves readable screen text. Matching graphite frame uses the same geometry, camera and pose.

`source/encode-orbit.py`: WebP quality 90, transparent. Blender/PNG originals stay local. Delivery uses 240 frames and one graphite still. The experimental Eevee control images are not delivery assets.

## Resilience and verification

Reduced motion, Save-Data and failed loading fall back to normal static content without a long sticky spacer. Hidden-tab/offscreen animation stops. Pause control stops autoplay. Only 16 decoded frames are retained, with 2 decodes in flight. Cyclic directional prefetch crosses the loop boundary; frame zero stays decoded for the lineup. A nearby decoded pose can be shown while the exact frame is pending, without blending or double edges. Twelve independent fetch workers replace sequential batch barriers; compressed source frames are retained for reversible scrubbing. There is no adjacent-frame crossfade that would duplicate edges.

Run `node --test preview-phone/timeline.test.mjs preview-phone/frame-cache.test.mjs`. Ten tests cover scroll-driven handoff from arbitrary autoplay phases, mid-handoff reversal, full rotation, deterministic mobile/desktop mapping, bounded cache, loop-boundary prefetch, late decoder results, rapid direction changes and decode failure.

Browser review must additionally cover hero rotation, docking, forward/reverse scrolling, readable screen orientation, mobile copy placement, reduced-motion fallback and links. Tests alone do not establish perceived cinematic quality.

Previous preview HTML/CSS/JS is backed up locally in `source/checkpoints-20261215/`.
