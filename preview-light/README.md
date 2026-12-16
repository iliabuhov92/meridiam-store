# Lightweight control preview

Comparison URL: `/preview-light/`. The previous `/preview-phone/` implementation is unchanged.

This is a diagnostic alternative, not a claim that the original performance problem is solved on every device. It deliberately removes the image-sequence renderer, frame fetching, bitmap decoding, and inertial catch-up controller.

- Hero uses the existing original eight-second video, without re-encoding.
- The lineup and benefits share the same rear-view silver still. Graphite is a second still. No rotation or angle swap occurs during the transition.
- Wheel/trackpad input inside the presentation starts a 560ms transition to the next complete composition. The lineup and each of the four benefits have explicit stops. A 140ms quiet interval or a renewed strong impulse/reversal after a completed transition separates gesture bursts; small deltas accumulate to a 10px threshold. Inputs during an animation and its momentum tail are consumed, not queued. At either end outward input immediately releases native scrolling, before the gesture lock is consulted. Cancellation resets the lock as well.
- Keyboard, touch, links, resize, hidden-tab changes and reduced-motion preferences can interrupt the transition. Reduced motion and compact-height layouts do not intercept wheel events. Outside the scene, scrolling stays native.
- Transform and text opacity follow document scroll; there is no image-sequence renderer or continuous idle render loop. The finite transition uses requestAnimationFrame only for its 560ms duration.
- The hero scrolls out in ordinary document flow. Only the lineup-to-benefits scene is pinned.
- Video pauses offscreen or in a hidden tab. Reduced motion, Save Data, or a rejected autoplay request leaves a still image.
- Camera and collection images load near the viewport. No-JavaScript and reduced-motion users get a normal static layout.

Existing media files and their quality are preserved. Compare first opening, a strong down/up gesture, and pause on the same device/network with `/preview-phone/`.

Gesture logic tests: `node --test gestures.test.mjs`. Real trackpad gesture boundaries are inferred from event timing, not supplied by the browser; device-specific confirmation remains necessary.

