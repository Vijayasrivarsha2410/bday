# Surya Babu Birthday Website 💙

A responsive black-and-electric-blue birthday surprise website with an emotional letter, 11 bundled photos, an interactive 3D photo-stack gallery, side emojis, friendship notes, a mini quiz, playful roast/toast buttons, and celebration effects.

## Run locally

1. Extract the ZIP file.
2. Keep `index.html`, `style.css`, `script.js`, and the `photos/` folder together in the same folder structure.
3. Open `index.html` in a browser, or open the folder in VS Code and use Live Server.

## Photo gallery

- The gallery uses a 3D photo-stack layout: the current photo is in front, with the previous and next photos peeking out at the sides.
- Tap/click a side photo to bring it to the front, or use the blue arrow buttons.
- Swipe left/right on a phone or use the keyboard arrow keys to move through memories.
- Tap/click the front photo to open the full-screen viewer; use its arrows to browse.
- Use **Add photos** or the drop area to preview extra photos. Extra photos selected from your device are temporary previews and are not bundled into the website automatically.

## Publish

Upload the complete folder (including the `photos/` folder) to GitHub Pages, Netlify, or another static website host. Do not upload only the HTML file; the photos and CSS/JS files are required.


## Continuous photo-rain effect

The website now uses the 11 bundled memories as small falling photo cards in the background. The effect starts automatically when the page opens, keeps running while the page is visible, pauses when the browser tab is hidden, and is cleaned up when the page is left. The cards sit behind the content and do not block clicks.

Keep the `photos` folder beside `index.html`, `style.css`, and `script.js` when publishing.


## Interactive birthday-cake finale

The birthday finale includes a CSS-drawn blue cake with three flickering candles. Press **Blow the candles** to extinguish them, reveal a heartfelt wish, and launch a confetti celebration. It works without extra images, audio files, or external services.
