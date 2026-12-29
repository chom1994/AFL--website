# Dr. Amirul Faiz Luai: personal website

A static, interactive site. No build step and no dependencies: open `index.html` in a browser.

- **Pages:** each `<section>` inside `<main>` in `index.html` is one page, named by its `id` and `data-name`.
- **Content:** `js/data.js` (presentations, papers, products, awards, links), `js/more.js` (courses, supervision, and co-authors, countries and citations for each paper, in the same order as the papers), `js/books.js` (books), `js/teaching.js`. The biography is in `index.html`.
- **CV:** replace the PDFs in `cv/`, keeping the file names, and the page pictures beside them. Then change the `CVV` date in `js/app.js`.
- **Books:** `books/` holds only the three preview pages of each book, never the full files.
- **Code:** `js/dots.js` (home page shapes), `js/name.js` (the interactive name), `js/field.js` (background, cursor and click effects), `js/papers.js` (publications map), `js/live.js` (live citation numbers), `js/map.js` (presentations map), `js/research.js`, `js/xai.js`, `js/net.js`, `js/lab.js` (research page), `js/app.js` (everything else).
- **Photos:** `assets/portrait.webp` and `assets/headshot.webp` (CV), both with transparent backgrounds.

A new talk in a new city needs an entry in `HUB` in `js/map.js`.

## Credits

Icons: Lucide (ISC licence). Fonts: Oxanium (the name), IBM Plex Sans and IBM Plex Mono (SIL Open Font License). Earth colours: NASA Blue Marble (public domain).

## Publishing

Live at https://dramirulfaiz.web.app

Run `./version.sh`, then commit and push. Each push publishes to Firebase Hosting through `.github/workflows/firebase.yml` (settings in `firebase.json`). It needs a repository secret named `FIREBASE_KEY`: the JSON key of a service account with the Firebase Hosting Admin role. Never commit that key.
