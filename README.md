# Mahone Bay

Ryan Fischback’s portfolio. The home page is in `public/index.html`, the styles are in `public/style.css` and the fishing game, receipt example and gallery live in `public/site.js`. No runtime dependencies or credentials are needed.

## Local development

Use Node 22. Run `npm start` to serve the source at http://127.0.0.1:3000. Refresh after edits. Run `npm test` to build the site and check the local links, assets, social preview, LocalizeCare and 404. Run `npm run build` and then `node scripts/serve.mjs --built` to preview the production output.

## Netlify

Netlify runs `npm run build` and serves `build/`. Keep `public/localizecare.html` as a separate document. There is no SPA fallback. Missing URLs use `public/404.html`. The site's canonical and sharing URLs use ryanfischback.com.

## Details worth testing

- Cast from the button or water. Reel in when prompted. Five species unlock night fishing. Best catches and time of day are saved in local storage under `mahone-bay-v1`. Sound starts off.
- The artwork uses a 1672 × 941 coordinate system. Keep the pier and the character's hand aligned with the SVG rod when swapping the day and night images.
- Try the Fin receipt, six gallery images, arrow keys, touch swipes, contact controls and job descriptions on a phone and desktop. Check the game again with reduced motion enabled.
- The Android control offers both Google Play and the web app. Check the Play listing before switching to a direct link.

The Fin product images are from usefinapp.com and the Canadian App Store. The two pixel scenes were made for this portfolio using image generation. Font licenses are included in `public/fonts/`.
