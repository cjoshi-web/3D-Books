# Devansh — Interactive 3D Gujarati Book PWA (Standalone)

Zero third-party runtime dependencies, zero external CDNs, ready to host directly from GitHub Pages with no build step required.

## Deploy on GitHub Pages
1. Push this folder (`index.html`, `manifest.json`, `sw.js`, `css/`, `js/`, `content/`, `assets/`) to your GitHub repository.
2. Open **Settings → Pages → Deploy from a branch** and select `main` / `/ (root)`.
3. Visit your GitHub Pages URL — works on desktop and installs offline as a mobile PWA.

## Add or Edit a Chapter (Modular)
- Edit any chapter inside `content/chapters/chapter-0X.js`.
- To add a new chapter: create `content/chapters/chapter-10.js` and add 1 line to `content/book-index.js`.
- To edit glossary terms: update `content/glossary-data.js` and reference them anywhere as `[[termKey]]`.
- To tweak themes (`encyclopedia`, `cream`, `dark`): edit `css/themes.css`.
- Optional offline Gujarati font lock: place a local `.woff2` file in `assets/fonts/` and declare `@font-face` inside `css/base.css`.
