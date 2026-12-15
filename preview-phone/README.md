# Phone — visual prototype

Approved direction: mostly light grey scenes, Phone leads the hero, one deep blue Buds scene later. This isolated review page does not replace the store homepage. Devices and prices are fictional.

## Current camera approach
121 original Blender frames, 1000 × 1000, fixed studio lights. The expanded source frame preserves both side edges and the top throughout the camera move; lower-body cropping is intentional. The square canvas is displayed at its true aspect ratio, with side overscan around the portrait hero film. `control-frames.html` presents the opening, midpoint and closing renders.

Native scroll selects a single sharp frame directly. No adjacent-frame blending, artificial scroll damping, wheel interception or delayed progress. The existing v13 looping video still leads the hero, with the existing brief dissolve into the rear camera pose: these remain two separate media sequences, not one continuous 3D scene.

Delivery frames are fetched as compressed blobs in small batches. `frame-cache.js` keeps at most 12 decoded ImageBitmaps, decodes at most two concurrently, and discards stale results after a direction change. This avoids keeping all 121 full-resolution images decoded. On missing sequence files or unsupported ImageBitmap decoding, the page retains the static flow. Mobile, short viewports, reduced motion and Save-Data skip the sequence.

On enhanced desktop layouts, introduction, camera and body share one sticky stage. The incoming caption starts while the outgoing caption moves upward. Camera and body images move through separate vertical positions during the handoff; their poses are not crossfaded. Reverse scrolling reverses the same timeline. The original body chapter stays available in the static/mobile fallback; the glass chapter follows the shared stage. Silver/graphite finish controls and shopping links remain unchanged. Review Phone before expanding to Book/Buds.

## Sources and verification
- `source/render-approach-v2.py`: own `phone-study-v2/meridiam-phone-photo-v2.blend`, Cycles 64 samples, Metal GPU, consistent camera positions and framing bounds.
- `source/encode-approach-v2.py`: WebP quality 90, transparent background. PNG masters stay local.
- `frame-cache.test.mjs`: run `node --test preview-phone/frame-cache.test.mjs` from the store root. Covers direction changes, memory limit, disposal and decoder failures.
- Render edge audit checks alpha at the top, left and right boundaries of every source frame. This does not certify subjective smoothness on every device; live browser review is also required.

## Overall storyboard
1. Phone introduction and shopping link.
2. Camera, body edge and glass.
3. Finishes and configuration.
4. Book: profile, lid opening, screen and keyboard.
5. Buds: deep blue scene, case, plastic and metal details.
6. The three devices together.
7. Catalogue, configurations, service information and demo checkout.

The scroll-driven stage now includes the glass chapter: introduction → camera → body → screen, then the finish selector. All handoffs use native scroll position and reverse with scrolling. Static fallback retains all chapters.

Pinned scene revision: device views stay in the right-hand stage. Scroll-controlled vertical masks reveal the next stationary view without overlapping transparent poses or translating devices offscreen. Captions retain their vertical slide transition. The initial camera approach remains the original frame sequence.
