# Beyond Code promo film

36-second, 1920×1080 promo for Beyond Code 2027 (no speakers), with a
synthesised 120 BPM soundtrack. Everything is drawn from code in `promo.js`,
using the brand wordmark, palette, fonts and the binoculars poster.

A second film, `merch.js` / `merch.html`, is a ~34-second merch drop spot
(128 BPM afro-house soundtrack, product photos from `assets/merch/`). It gets
one bar per entry in `PRODUCTS`, so adding a product lengthens it by 1.875 s.

## Re-render

```powershell
cd promo
npm install
npm run render      # → ../output/video/beyond-code-promo.mp4 (H.264 + AAC, fast-start)
npm run render:merch  # → ../output/video/beyond-code-merch.mp4
node verify.mjs merch # decodes an MP4 and saves stills to ../output/video/stills/<film>/
node frames.mjs merch 4 9.5  # quick preview frames, no encoding
node clothes.mjs      # 1080×1350 "order now" cards → ../output/merch-images/
```

Rendering uses your installed Chrome or Edge in headless mode (set
`BROWSER_PATH` to use another). It encodes frame by frame with WebCodecs and
muxes with Mediabunny (`vendor/`), so no ffmpeg is needed.

## Preview / edit

```powershell
node serve.mjs      # then open http://localhost:4321/?preview
```

Scrub with the slider, or press Play to hear the soundtrack. Scene timings live
in `draw()`; copy (dates, venue, sessions) is in the scene functions near the
top of `promo.js`.
