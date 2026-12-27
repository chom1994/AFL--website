# Dr Amirul Faiz bin Luai: personal website

A static, interactive site. No build step and no dependencies: open `index.html` in a browser.

- **Pages:** each `<section>` inside `<main>` in `index.html` is one page, named by its `id` and `data-name`.
- **Content:** `js/data.js` (talks, papers, products, awards, links) and `js/cvdata.js` (extra detail for the CV builder). Add a new paper to `js/data.js` and a matching `cites` line in `js/cvdata.js`. The biography and headline numbers are in `index.html`.
- **Code:** `js/dots.js` (home page shapes), `js/field.js` (background that follows the cursor), `js/map.js` (talks map), `js/net.js` and `js/lab.js` (AI lab), `js/xai.js` (explainable risk demo), `js/cv.js` (CV builder), `js/app.js` (everything else).
- **Photos:** `assets/portrait.webp` and `assets/headshot.webp` (CV), both with transparent backgrounds.

A new talk in a new city needs an entry in `HUB` in `js/map.js`.

## Credits

Fonts: IBM Plex Sans and IBM Plex Mono (SIL Open Font License). Earth colours: NASA Blue Marble (public domain).

## Publishing

Live at https://dramirulfaiz.web.app

Run `./version.sh`, then commit and push. Each push publishes to Firebase Hosting through `.github/workflows/firebase.yml` (settings in `firebase.json`). It needs a repository secret named `FIREBASE_KEY`: the JSON key of a service account with the Firebase Hosting Admin role. Never commit that key.
