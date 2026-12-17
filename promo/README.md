# Beyond Code promo film

36-second, 1920×1080 promo for Beyond Code 2027 (no speakers), with a
synthesised 120 BPM soundtrack. Everything is drawn from code in `promo.js`,
using the brand wordmark, palette, fonts and the binoculars poster.

A second film, `merch.js` / `merch.html`, is a ~34-second merch drop spot
(128 BPM afro-house soundtrack, product photos from `assets/merch/`). It gets
one bar per entry in `PRODUCTS`, so adding a product lengthens it by 1.875 s.

A third, `teaser.js` / `teaser.html`, is a 20-second "Anticipate" teaser
(120 BPM trailer soundtrack). It names only April 2027 and Ibadan, not the
exact date, and ends on the binoculars poster and the wordmark.

A fourth, `anticipate.js` / `anticipate.html`, is a 34-second version with a
120 BPM half-time trap soundtrack (808s, rolling hats, bell melody). It shows
real screens of the site from `assets/site/`, captured by `node shots.mjs
[baseUrl]` with the dev server running (people-focused sections are left out,
and the exact day is shown as "April 2027"), and builds to a single
"ANTICIPATE" drop framed by binocular lenses.

`anticipate-vertical.html` is the same film as a 1080×1920 (9:16) cut for
Instagram Reels and TikTok: it loads `anticipate.js` with `window.VERTICAL`
set and re-lays the scenes in `anticipate-vertical.js`, keeping text clear of
the apps' side buttons and caption area. Its phone screens come from
`node shots.mjs <baseUrl> --mobile` (`assets/site/*-mobile.png`).

A standalone Anticipate flyer (not used in the film) is `flyer.js` /
`flyer.html` with 3D icons from `icons3d.js`; `node flyer.mjs` exports it to
`../output/flyers/anticipate-flyer.png`.

## Re-render

```powershell
cd promo
npm install
npm run render      # → ../output/video/beyond-code-promo.mp4 (H.264 + AAC, fast-start)
npm run render:merch  # → ../output/video/beyond-code-merch.mp4
npm run render:teaser # → ../output/video/beyond-code-teaser.mp4
npm run render:academy # -> ../output/video/beyond-code-academy.mp4 (48 s Academy promo)
npm run render:register # -> ../output/video/beyond-code-register.mp4 (60 s, why register)
npm run render:anticipate # → ../output/video/beyond-code-anticipate.mp4
npm run render:vertical   # → ../output/video/beyond-code-anticipate-vertical.mp4 (9:16)
node verify.mjs merch # decodes an MP4 and saves stills to ../output/video/stills/<film>/
node frames.mjs merch 4 9.5  # quick preview frames, no encoding
node clothes.mjs      # 1080×1350 "order now" cards → ../output/merch-images/
node flyer.mjs        # 1080×1350 Anticipate flyer → ../output/flyers/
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
