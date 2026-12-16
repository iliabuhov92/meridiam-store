# One continuous transition: lineup → benefits

Isolated review at `/preview-transition/`; previous versions are unchanged.

## Choreography (8 seconds)

0–1.2s: both rear poses hold. Heading and labels disappear before devices move.
1.2–2.2s: graphite leaves the frame, silver stays still.
2.2–3.6s: silver moves into its final position (on mobile it also scales down and moves lower).
3.6–7.2s: silver turns from the rear to the screen using 108 original Blender orbit poses.
7.2–8s: the final pose holds and the benefits copy appears.

Both products, their positions, and their rotation are composited into the same video; there are no DOM product swaps or translucent duplicate phones. Text remains HTML and follows decoded media time. The desktop film is 1280×800; mobile 720×1000. H.264 is encoded all-intra (each frame independently decodable) for seeking, with faststart metadata. Source script is `source/encode.py`; input PNGs remain in the original local orbit folder. Source files are not duplicated in this preview.

Use “Посмотреть движение” first to evaluate choreography at a steady 30fps independently of input. Then scroll: one pinned scene maps native scroll position to video time. At most one seek is in flight; new input replaces the target instead of adding to a queue. No wheel interception or gesture lock. Very fast scrolling can skip intermediate poses; this review does not guarantee every pose is shown for every gesture.

Reduced motion removes the long pinned spacer; the movie plays only when explicitly requested. Native video poster remains available if playback fails. Errors disable the preview button and remove the long spacer.

