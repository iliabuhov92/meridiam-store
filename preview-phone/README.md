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
