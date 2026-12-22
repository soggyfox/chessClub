# Malahide Chess Club

The public website is built with Astro as a static site. The previous React
version is retained in `my-react-app/`; the new site source lives in `site/`.

## Local development

```sh
npm --prefix site ci
npm --prefix site run dev
```

Create and preview a production build:

```sh
npm --prefix site run build
npm --prefix site run preview
```

The static output is written to `site/dist/`. The build includes the custom
domain file and GitHub Pages configuration.

## Publishing

GitHub Pages serves the root of `main` from the public
`soggyfox/malahidechessclub-site` repository at
`https://malahidechessclub.com/`.

After building, copy the **contents** of `site/dist/` to the root of a
deployment checkout of `soggyfox/malahidechessclub-site`. Commit and push only
those generated static files. Do not copy Astro source, `node_modules`, or
build caches to the deployment repository.

The custom domain and HTTPS certificate are configured in GitHub Pages. DNS
for the domain is managed through the domain provider; preserve the existing
GitHub Pages records when making DNS changes.

## Content

The page links to the Irish Chess Union for current club and event details,
Chess-Results for the 2026 tournament standings, and Lichess for the daily
puzzle. Registration or payment links should be added only when the organiser
publishes an official registration page.
