# Dr Amirul Faiz bin Luai: personal website

A static, interactive site. No build step and no dependencies: open `index.html` in a browser.

- **Update content:** edit `js/data.js` (talks, papers, products, career, awards, links). The biography and headline numbers are in `index.html`.
- **Hero shapes:** `js/hero.js`. **AI lab:** `js/net.js` (the network) and `js/lab.js` (the display). **Dental chart, budget simulator, papers, CV search:** `js/app.js`. **Game:** `js/game.js`.
- **CV builder:** `js/cv.js`, with extra CV detail in `js/cvdata.js`. Add new papers to both `js/data.js` and the matching `cites` line in `js/cvdata.js`.
- **Photo:** replace `assets/portrait.webp` (transparent background).

The dental chart holds exactly 32 talks, one per tooth. If you add a talk, remove one or rework the chart, and update the "32" text in `index.html`.

## Publish with GitHub Pages

In the repository, go to Settings, then Pages. Choose "Deploy from a branch", pick the branch and `/ (root)`, and save.

## Credits

Font: Geist (SIL Open Font License). Earth image: NASA Blue Marble (public domain).
