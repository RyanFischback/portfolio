# Mahone Bay

Ryan Fischback’s portfolio. The home page is in `public/index.html`, the styles are in `public/style.css` and the fishing game and VGen challenge controls live in `public/site.js`. No runtime dependencies or credentials are needed.

## Local development

Use Node 22. Run `npm start` to serve the source at http://127.0.0.1:3000. Refresh after edits. Run `npm test` to build the site and check the local links, assets, social preview, LocalizeCare and 404. Run `npm run build` and then `node scripts/serve.mjs --built` to preview the production output.

## Netlify

Netlify runs `npm run build` and serves `build/`. Keep `public/localizecare.html` as a separate document. There is no SPA fallback. Missing URLs use `public/404.html`. The site's canonical and sharing URLs use ryanfischback.com.

## Details worth testing

- Cast from the button or water. Reel in when prompted. Five species unlock night fishing. Best catches and time of day are saved in local storage under `mahone-bay-v1`. Sound starts off.
- The artwork uses a 1672 × 941 coordinate system. Keep the pier and the character's hand aligned with the SVG rod when swapping the day and night images.
- Try switching the three VGen challenges with buttons, arrow keys and touch swipes. Check the gallery links, contact controls and résumé links on a phone and desktop. Check the game again with reduced motion enabled.
- The Android control offers both Google Play and the web app. Check the Play listing before switching to a direct link.

The Fin product images are from usefinapp.com. Factly screenshots come from its [App Store listing](https://apps.apple.com/us/app/factly/id6758357204). VGen screenshots link to the original [Egg](https://vgen.co/challenge/apr-2025), [Elegance](https://vgen.co/challenge/jul-2025) and [Feast](https://vgen.co/challenge/sep-2025) galleries with artist credits. The daytime, night and sunset pixel scenes were made for this portfolio using image generation. Font licenses are included in `public/fonts/`.


## Résumé

The portfolio uses a separate public résumé. The desktop dialog reads `public/resume.html` on first open. The mobile links and the desktop download use `public/Ryan-Fischback.pdf`. After editing the HTML, print it in Chromium using the CSS page size with no browser headers or footers, then check both pages of the saved PDF. Changes to the original Google Doc do not update these files.
