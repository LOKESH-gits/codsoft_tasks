# QUIZORA — Standalone Build (v2, fully offline-safe)

Two files: `index.html` and `bundle.js`. Keep them in the same folder.

Unlike the previous build, this version bundles React, ReactDOM, every
icon, and every chart directly into `bundle.js` at build time — there is
no CDN import map, no Babel-in-browser, and no runtime dependency on
lucide-react or recharts loading correctly over the network. The only
external request the page makes is the Tailwind CDN script for styling
(and optionally Google Fonts); if either of those is blocked, the app
still boots and works, just with fewer custom fonts/styles.

## Run locally to test

```bash
cd path/to/this/folder
python3 -m http.server 8000
```
Open `http://localhost:8000`.

## Deploy for a public link

Same two files, any static host:
- Netlify Drop: https://app.netlify.com/drop — drag this folder in
- GitHub Pages: upload both files to a repo, enable Pages
- Vercel / Cloudflare Pages: import this folder

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@quizora.demo | admin123 |
| User | user@quizora.demo | user123 |

Built by LOKESH B.
