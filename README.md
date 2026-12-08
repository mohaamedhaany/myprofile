# Mohamed Hany — personal page

A single static page. No framework, no build step, no server.

## Files
```
index.html            the whole page
assets/style.css      design tokens and layout
assets/app.js         light / dark switch (remembers the choice)
assets/fonts/*.woff2  Tajawal, latin + arabic subsets (self-hosted)
```

## Put it online
Upload the folder as it is. Any of these work:
- Netlify / Cloudflare Pages / Vercel: drag the folder in, no settings needed.
- GitHub Pages: push the folder, point Pages at it.
- Any shared host: drop it in `public_html`.

`index.html` is the entry point, so a plain folder upload is enough.

## Editing
- Text lives in `index.html`, in the order it appears on the page.
- Colours, type and spacing are the custom properties at the top of `assets/style.css`
  (dark values first, then `[data-theme=light]`).
- Every drawing is inline SVG in `index.html`; nothing is loaded from outside.

## Theme
Dark by default. The switch stores the choice in `localStorage` under `mh-theme`.
Append `?thm=light` or `?thm=dark` to the URL to force one (useful for screenshots).
