# Native scroll comparison — three scenes

URL: `/preview-snap/`. All previous prototypes remain unchanged.

Three ordinary document sections: hero video, two-colour lineup, and benefits. Root CSS uses `scroll-snap-type: y mandatory`, section `scroll-snap-align: start`, and header-sized scroll padding. Short viewports and reduced motion use proximity snapping. Oversized content is not clipped: sections have minimum heights, not fixed heights.

There are no wheel, touch or scroll event handlers, no preventDefault, no scrollTo, no gesture detector, no frame fetcher and no requestAnimationFrame loop. The browser owns all scroll movement and snap settling. Strong gestures may skip a scene; this prototype deliberately does not promise one gesture per scene.

JavaScript only observes visibility, highlights the current section link, controls native video playback and adds a small CSS entrance animation to text. Without JS the text and static images remain visible, and CSS snapping still works. Video media is unchanged from the original prototype.

Validation: syntax check and desktop/mobile browser checks for forward/reverse scrolling, hash navigation, readable third section and no horizontal overflow. Actual trackpad feel must still be evaluated on the user's hardware.

