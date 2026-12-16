# One continuous transition: lineup → benefits

Isolated review at `/preview-transition/`; previous versions are unchanged.

## Choreography (8 seconds)

0–0.8s: lineup holds.
0.8–1.9s: graphite leaves while silver simultaneously moves and begins turning.
0.8–2.6s: silver moves into its final composition (smaller and lower on mobile).
0.8–5.6s: silver turns continuously from the rear to the screen.
1.65–2.6s: the benefits eyebrow and heading reveal as the phone clears their space.
2.65–3.4s: introductory benefit text reveals during rotation.
4.1–4.85s: screen detail reveals while the phone turns towards its front.
5.6–8s: final composition holds for reading.
All text fades and offsets are reversible functions of the displayed film time.

Both products, their positions, and their rotation are composited into the same video; there are no DOM product swaps or translucent duplicate phones. Text remains HTML and follows decoded media time. The desktop film is 1280×800; mobile 720×1000. H.264 is encoded all-intra (each frame independently decodable) for seeking, with faststart metadata. Source script is `source/encode.py`; input PNGs remain in the original local orbit folder. Source files are not duplicated in this preview.

Use “Посмотреть движение” first to evaluate choreography at a steady 30fps independently of input. Then scroll: one pinned scene maps native scroll position to video time. At most one seek is in flight; new input replaces the target instead of adding to a queue. No wheel interception or gesture lock. Very fast scrolling can skip intermediate poses; this review does not guarantee every pose is shown for every gesture.

Reduced motion removes the long pinned spacer; the movie plays only when explicitly requested. Native video poster remains available if playback fails. Errors disable the preview button and remove the long spacer.
