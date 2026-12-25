# keithsoyars.com

Static website for Keith Soyars. Plain HTML, CSS and vanilla JavaScript, with **no build step**.

## Folder structure

```
keithsoyars-site/
├── index.html                      Homepage
├── 404.html                        Not-found page (Cloudflare Pages serves this automatically)
├── essays/
│   ├── index.html                  Essays archive
│   └── building-the-strength-to-read-the-book/
│       └── index.html              Essay #1
├── outlived/
│   ├── index.html                  Outlived documentary hub
│   ├── nikolai-vavilov/            Episode 1
│   ├── jean-francois-champollion/  Episode 2 (Coming Soon)
│   ├── socrates/                   Episode 3 (Coming Soon)
│   ├── christopher-mccandless/     Episode 4 (Coming Soon)
│   └── helen-keller/               Episode 5 (Coming Soon)
├── books/index.html                Books
├── about/index.html                About
├── rss.xml                         Full-text RSS 2.0 feed
├── sitemap.xml                     Sitemap (canonical URLs)
├── robots.txt                      Points to the sitemap
├── llms.txt                        Plain summary for AI readers
├── favicon.ico                     K monogram (16/32/48/64)
├── favicon.svg                     K monogram
├── README.md
└── assets/
    ├── css/styles.css              Main site styling, including the Paper / Day / Night themes
    ├── css/third-round.css         Isolated Third Round pages
    ├── js/site.js                  Theme toggle and essay text-size controls
    ├── js/essay-audio.js           Optional essay audio bar
    ├── js/third-round.js           Isolated Third Round pages
    ├── fonts/                      Self-hosted Fraunces and Source Serif 4 (woff2)
    └── images/                     Book covers (JPEG + WebP, 280/560 px) and og-default.jpg
```

## Deploying on Cloudflare Pages

- Framework preset: **None**
- Build command: *(leave empty)*
- Build output directory: **/** (the repository root)

Connect the GitHub repository in Cloudflare Pages, then add `keithsoyars.com` (and `www`) as a custom domain.

## Newsletter form (Buttondown)

Every signup form posts to Buttondown:

```html
<form action="https://buttondown.com/api/emails/embed-subscribe/keithsoyars" method="post" target="_blank">
```

The public newsletter page is https://buttondown.com/keithsoyars.

## Reading settings

- **Paper / Day / Night** theme button in the header on every main-site page. The choice is saved in `localStorage` (`ks-theme`).
- **A− / A+** text-size buttons appear on essay pages only.

## Adding a new essay

1. Copy the folder of an existing essay to a new folder with a short lowercase slug.
2. Update the title, metadata, and essay text.
3. Add the essay to `essays/index.html`, `rss.xml`, `sitemap.xml`, and `llms.txt`.

### Optional audio

Essay pages include a quiet audio bar. To attach a recording, put the file in `assets/audio/` and add `src` to the `<audio>` element:

```html
<audio controls preload="none" src="/assets/audio/new-essay-slug.mp3">Your browser does not support audio playback.</audio>
```

Until an MP3 is present, the bar opens to a placeholder note.

## Adding or publishing an Outlived episode

1. Open the episode page under `outlived/`.
2. Replace the Coming Soon video slot with a 16:9 YouTube embed.
3. Change the hub card status from `Coming Soon` to `Watch`.
4. Update `sitemap.xml` and `llms.txt`.

## Copy and links

- *Stop Re-Explaining Yourself to AI*: https://www.amazon.com/dp/B0HW9ZPYKX
- *A Shadow Beside You* (Poetry): https://www.amazon.com/dp/B0HVKPSQTY
- Amazon Author page: https://www.amazon.com/stores/author/B0HW2MSX62
- X: https://x.com/Keithmmb
- Newsletter: https://buttondown.com/keithsoyars
- Outlived Episode 1: https://youtu.be/iQrACX9tnDw
