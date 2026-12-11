# hellocharmcity.com

The Hello Charm City website. Plain HTML and CSS, built by one small script with no dependencies.

## How it works

- `data/issues.json`: every newsletter issue shown on the site (newest is picked automatically).
- `data/guides.json`: the free guides.
- `data/site.json`: email, Instagram and newsletter signup links.
- `assets/`: stylesheet, favicon and the social sharing image.
- `scripts/build.mjs`: turns the data into pages in `_site/`.

Every push to `main` rebuilds and publishes the site through GitHub Pages (`.github/workflows/pages.yml`).

## Add a new issue

Add an entry to the top of `data/issues.json`:

```json
{
  "newsletter": "kids",
  "date": "2027-01-05",
  "title": "Issue title",
  "excerpt": "One or two sentences on what's inside.",
  "url": "https://hellocharmcitykids.beehiiv.com/p/the-post-slug"
}
```

`newsletter` is `kids` for Hello Charm City Kids or `hcc` for Hello Charm City.

## Preview locally

```sh
node scripts/build.mjs
npx serve _site
```

## Design

Colors, fonts and marks follow the Hello Charm City design system used in the PDF guides: rust, gold and cream palette, Lora display type with Inter body, the orange sparkle, the gold highlighter swoosh and the rust Baltimore skyline.
