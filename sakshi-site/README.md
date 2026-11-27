# Sakshi's Personalized Website

A mobile-first, interactive, no-build-step gift website built with plain HTML, CSS, and vanilla JavaScript.

## Files
- `index.html` — Page shell and Google Fonts (`Fredoka` and `Inter`)
- `styles.css` — Mobile-first light theme, sticker cards, animations, and `prefers-reduced-motion` support
- `content.js` — **All** copy, names, jokes, red flags, fortunes, slider reactions, and WhatsApp settings
- `app.js` — Screen flow, mini-game, fortune teller, rating sliders, and dodging finale button

## How to Personalize (`content.js`)
1. Open `content.js`.
2. Update `names.her` / `names.me` if needed.
3. Set your WhatsApp number (with country code, digits only, no `+` or spaces) in `whatsapp.numberWithCountryCode` and customize `whatsapp.prefilledMessage`.
4. Swap in your real inside jokes, quirks, and her favorite foods inside `screens` and `callback`.

## Deploy Free on Netlify
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag the entire `sakshi-site` folder onto the upload zone.
3. Share the generated URL!
