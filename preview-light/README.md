# Lightweight control preview

Comparison URL: `/preview-light/`. The previous `/preview-phone/` implementation is unchanged.

This is a diagnostic alternative, not a claim that the original performance problem is solved on every device. It deliberately removes the image-sequence renderer, frame fetching, bitmap decoding, and inertial catch-up controller.

- Hero uses the existing original eight-second video, without re-encoding.
- The lineup and benefits share the same rear-view silver still. Graphite is a second still. No rotation or angle swap occurs during the transition.
- Native scroll directly sets transforms and text opacity; one requestAnimationFrame is scheduled per batch of scroll events, with no self-scheduling loop.
- The hero scrolls out in ordinary document flow. Only the lineup-to-benefits scene is pinned.
- Video pauses offscreen or in a hidden tab. Reduced motion, Save Data, or a rejected autoplay request leaves a still image.
- Camera and collection images load near the viewport. No-JavaScript and reduced-motion users get a normal static layout.

Existing media files and their quality are preserved. Compare first opening, a strong down/up gesture, and pause on the same device/network with `/preview-phone/`.

