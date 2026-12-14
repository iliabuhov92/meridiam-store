# Phone — visual prototype, 14.12.2026

Approved direction: mostly light grey scenes; one deep blue Buds scene later; Phone leads the hero; deliberate macro cropping in the details chapter.

This reviewable slice contains a compact sticky header, enlarged hero with the existing v13 product film, three new rendered detail views (camera / frame / glass), scroll-triggered crossfades and text reveals, two rendered finish variants, and direct links to the working demo store. It does not replace the published store homepage.

The hero reuses v13 motion; the new darker glass material appears in the detail still. Detail transitions are crossfades between rendered poses, not continuous 3D rotation. Mobile uses normal document flow with three separate image/text scenes. Reduced motion disables animation; Save-Data prevents the hero film from loading. No scrolling interception.

## Approved overall storyboard
1. Phone introduction and immediate shopping link.
2. Phone details: cameras, edge, glass.
3. Phone finishes and configuration.
4. Book: profile, lid opening, screen and keyboard.
5. Buds: deep blue scene, case opening, plastic and metal details.
6. All three devices in one consistent composition.
7. Catalogue, configurations, service information and demo checkout.

Review the first three chapters before expanding to Book and Buds. Existing shopping functions stay in the main store. Prices and devices remain fictional.

## Sources
`source/render.py` reads `phone-study-v2/meridiam-phone-photo-v2.blend` from the repository working directory. Renders are original project geometry, 1000 × 1200, Cycles 64 samples, transparent background. PNG masters remain local; WebP delivery files use quality 88. The public preview uses only relative URLs, with existing v13 media in the parent directory.

## Camera approach update
The desktop opening chapter now uses 41 original 800 × 1000 transparent Blender frames: the physical camera moves from the full rear view toward the camera module. Fixed lights and the same silver material are used across every frame. A single nearest frame is drawn at each scroll position; native scrolling is retained. The existing looping hero film dissolves into the rear pose before the approach starts (the video and scroll sequence are not one continuous 3D scene).

The camera description is now specific to the visible design, without invented photographic specifications. The duplicate camera card is removed. Edge and glass chapters still use crossfades.

Mobile, reduced motion, Save-Data and failed sequence loads retain normal page flow and a single camera close-up. The full sequence is not requested on initial mobile loads. Animation is enabled only after every frame decodes. A visitor who has already scrolled past the hero keeps the static fallback to avoid a sudden layout shift.

`source/render-approach.py` renders the approach using the existing own source model. `source/encode-approach.py` produces the delivery WebP files. PNG masters remain local.

## Regression correction
The rejected damped scrolling and timed fade were reverted. Adjacent-frame blending was also removed because it produced doubled camera/body edges at intermediate positions. This keeps the approved direct scroll response and draws one sharp frame at a time; the sequence still contains 41 frames.
