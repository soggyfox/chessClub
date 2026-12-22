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

The public `soggyfox/malahidechessclub-site` repository deploys
`https://malahidechessclub.com/` using its **Publish chess club website** GitHub
Actions workflow. The workflow loads the editorial files from that repository
and builds `site/` from `main` in this repository. It deploys `site/dist/`,
not the source or working tree.
When changing the Astro source, run the workflow in the publishing repository
after merging. Editorial changes merged there trigger it automatically.

The custom domain and HTTPS certificate are configured in GitHub Pages. DNS
for the domain is managed through the domain provider; preserve the existing
GitHub Pages records when making DNS changes.

## Club editing

Use `https://malahidechessclub.com/admin/` with GitHub write access to the
publishing repository. The website itself does not accept uploads or logins.
The admin page links to GitHub's file editor and upload screens:

- Add events in `content/events.json`. Use `YYYY-MM-DD` dates and an ICU event
  link (`icu`), a filename in `uploads/documents/` (`pdf`), or both.
- Add past results in `content/results.json` using a year, title, and only an
  HTTPS Chess-Results tournament `url`.
- Upload public JPG, PNG, or WebP gallery images to `uploads/photos/`. Use
  descriptive lowercase filenames with hyphens, and confirm permission to
  publish before uploading. PDFs also need lowercase, hyphenated filenames.

The local `site/content/` and `site/uploads/` are for previewing. The workflow
uses the corresponding files from the publishing repository for production.
Commit or merge edits to `main` to publish; validation failure leaves the
last successful deployment online.

## Historic results

The original club tables are available under the Results archive, alongside
Irish Chess Union standings and reports. The older data is separate from
new editorial results. To reproduce it, run
`node site/scripts/restore-results.mjs` in a full checkout; it reads the
archived tournament exports from Git history.
