# keithsoyars.com

Static website for Keith Soyars. Plain HTML, CSS and vanilla JavaScript, with **no build step**.

## Folder structure

```
keithsoyars-site/
├── index.html                      Homepage
├── 404.html                        Not-found page (Cloudflare Pages serves this automatically)
├── essays/
│   ├── index.html                  Essays archive
│   ├── letting-ideas-die/
│   │   └── index.html              Essay #2
│   └── building-the-strength-to-read-the-book/
│       └── index.html              Essay #1
├── books/index.html                Books & The Reader's Companion
├── subscribed/index.html           Newsletter welcome page (noindex; not in nav or sitemap)
├── about/index.html                About
├── outlived/
│   ├── index.html                  Outlived documentary series
│   ├── episodes.json               Structured episode data
│   ├── _episode-template.html      Copy this to add a new episode
│   └── vavilov/index.html          Episode 1: Nikolai Vavilov
├── rss.xml                         Full-text RSS 2.0 feed
├── sitemap.xml                     Sitemap (canonical URLs)
├── robots.txt                      Points to the sitemap
├── llms.txt                        Plain summary for AI readers
├── favicon.ico                     K monogram (16/32/48/64)
├── favicon.svg                     K monogram
├── README.md
└── assets/
    ├── css/styles.css              All styling, including the Paper / Day / Night themes
    ├── css/outlived.css            Outlived documentary pages only
    ├── js/site.js                  Theme toggle and essay text-size controls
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

**Central config note:** the Buttondown username is the last part of that URL (`keithsoyars`). It appears once per page, in these files:

- `index.html`
- `essays/index.html`
- `essays/building-the-strength-to-read-the-book/index.html`
- `essays/letting-ideas-die/index.html`
- `books/index.html`
- `about/index.html`
- `outlived/index.html`
- `outlived/vavilov/index.html`

If the Buttondown account ends up with a different username, replace `embed-subscribe/keithsoyars` with `embed-subscribe/YOUR-USERNAME` in those files (one find-and-replace across the repo). The Buttondown account has not been created yet, so the form will not accept signups until it exists and the username matches.

The confirmation redirect is a Buttondown account setting, not a hidden field in these forms. After a subscriber confirms, Buttondown should send them to `https://keithsoyars.com/subscribed/`. Set that URL in Buttondown under Settings → Subscribing (confirmation redirect), or with the newsletter field `subscription_confirmation_redirect_url`. The site forms only post the email address.

## Reading settings

- **Paper / Day / Night** theme button in the header on every page. The choice is saved in `localStorage` (`ks-theme`). On a first visit the site follows the device's dark-mode setting (Night if dark, otherwise Paper). A tiny inline script in each page's `<head>` applies the saved theme before the page paints, so there is no flash.
- **A− / A+** text-size buttons appear on essay pages only, on the byline row under the title. The choice is saved in `localStorage` (`ks-essay-size`) and applies to every essay.

## Adding a new essay

1. Copy the folder of an existing essay, e.g. `essays/building-the-strength-to-read-the-book/`, to a new folder with a short lowercase slug: `essays/new-essay-slug/index.html`.
2. In the copy, update:
   - `<title>`, meta description, canonical URL, Open Graph / Twitter tags
   - the JSON-LD `Article` block (headline, description, dates, wordCount, URL)
   - the title, date and reading time (about 220–240 words per minute)
   - the essay text inside `<div class="essay-body">` (paragraphs as `<p>`, section headings as `<h2 id="...">`)
3. Add the essay to `essays/index.html` (newest first) and, if it should be featured, to the "Start here" block on `index.html`.
4. Add an `<item>` to `rss.xml` with the full essay HTML inside `<content:encoded><![CDATA[ ... ]]></content:encoded>`, a permalink `<guid>`, and a `<pubDate>` in GMT.
5. Add the URL to `sitemap.xml` and to `llms.txt`.

### Optional audio (future)

Essays have **no** audio player unless a real recording exists. To add one later, place this block directly after the essay header (before `<div class="essay-body">`) and put the file in `assets/audio/`:

```html
<div class="essay-audio">
  <span class="label">Listen to this essay</span>
  <audio controls preload="none" src="/assets/audio/new-essay-slug.mp3">Your browser does not support audio playback.</audio>
</div>
```

Leave the block out entirely when there is no recording. Never show a player without audio behind it.

## Adding a new Outlived episode

`/outlived/` hosts long-form Sunday documentaries only. Episode data lives in `outlived/episodes.json`.

1. Add the new episode object to `outlived/episodes.json` (slug, title, YouTube id, chapters, canonical URL).
2. Copy `outlived/_episode-template.html` to `outlived/new-slug/index.html`.
3. Fill in the title, dates, embed, chapters, sources, and historical notes. Keep the canonical URL as `https://keithsoyars.com/outlived/new-slug`.
4. Add the episode to `outlived/index.html` (newest first).
5. Add `/outlived/new-slug /outlived/new-slug/ 200` to `_redirects`.
6. Add the URL to `sitemap.xml` and `llms.txt`.

Do not add Shorts or Reels pages under `/outlived/`.

## Copy and links

Site copy comes from the approved Phase 2 copy. Book links:

- *Stop Re-Explaining Yourself to AI*: https://www.amazon.com/dp/B0HW9ZPYKX
- *A Shadow Beside You* (Poetry): https://www.amazon.com/dp/B0HVKPSQTY
- Amazon Author page: https://www.amazon.com/stores/author/B0HW2MSX62
- X: https://x.com/Keithmmb
