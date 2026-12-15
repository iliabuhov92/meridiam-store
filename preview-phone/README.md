# Meridiam product story

Light-grey product-first presentation, adapted from the supplied Apple style reference. Original Meridiam devices; fictional products and prices.

## Movement
Native scrolling controls a single 241-frame Phone sequence: rear view, camera approach, withdrawal and rotation along the edge to the display. The camera chapter uses the approved first 121 renders; the following 120 frames are rendered from the same Blender scene and matching camera endpoint. Captions accompany the camera, body and display stages. The frame sequence is not blended with separate still poses. The initial looping hero video remains a separate opening asset with a brief dissolve into the sequence.

The sticky stage releases into the finish selector, followed by a sticky Book introduction and its product link. Book currently uses the approved still render, not a new 3D sequence.

## Visual system
Light-grey foundation, graphite type, blue reserved for restrained accents. Strong display hierarchy, minimal explanatory copy, no decorative card shadows. Book media uses 28px corners. No wholesale adoption of the reference's black theme.

## Delivery and fallback
Frames 000–120: 1000px originals. New rotation renders use 720px web resolution, Cycles 24 samples with denoising (early completed frames retain higher resolution). All are drawn into the same square canvas at the same aspect ratio. WebP quality 90. Decoded cache capped at 12 frames, at most 2 concurrent decodes. Native scroll without wheel interception or added inertia.

Mobile, short windows, reduced motion, Save-Data and failed sequence loading retain readable static sections. New camera work lives in source/render-story.py. Source PNGs and Blender files remain local. Delivery WebPs are published.

Validate with node --test preview-phone/frame-cache.test.mjs and browser review of forward/reverse scrolling, end release, finish controls and mobile fallback. Rendering quality and perceived smoothness require visual review; passing code tests does not certify them.

## Shared stage revision
Desktop enhancement mounts the existing finish controls and Book section inside the same sticky hero. One 650svh timeline drives the Phone sequence (0–57%), Phone-to-finish handoff (57–70%), interactive finish hold (70–80%), finish-to-Book handoff (80–95%) and Book hold before release. Images translate/scale while opacity and captions change together. This is a composed transition between existing assets, not a geometric morph. Mobile/reduced-motion restores the same DOM sections to their original document positions; inactive stage controls are inert.

Phone-to-Book pilot: an opaque Book panel rises over the retained finish scene. The Phone stays anchored and gently reduces scale; it does not crossfade into the laptop. Text exits before panel arrival. Both directions scrub the same transition.
