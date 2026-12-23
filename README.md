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

Use [ExternalLink](site/src/components/ExternalLink.astro) for links to other
sites so they open in a new tab. Keep club navigation and downloads as ordinary
links.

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

Open [Club editing](https://malahidechessclub.com/admin/) for direct links to
GitHub's file editors and upload screens. The editing links page is unlisted,
not password-protected. Editors sign in to their own GitHub accounts and need
write access to `soggyfox/malahidechessclub-site` to publish. A repository admin
can grant access under Settings → Collaborators. No separate password,
Actions secret, or server is needed.

Club stories are unlisted, not private. Anyone with the direct public link can
read them, but the story index and individual stories are omitted from
navigation and marked `noindex`. Use the GitHub editors to add or update
stories, YouTube links, events and results, or the upload screens for photos
and event PDFs. Commit to `main` or open a pull request for review.

[Publish chess club website](https://github.com/soggyfox/malahidechessclub-site/actions/workflows/publish.yml)
validates editorial changes and deploys them to GitHub Pages after they reach
`main`. The old `ADMIN_PASSWORD` and `SESSION_SECRET` can be removed from
the source repository's Actions secrets if they were set for the retired
Worker.

## Historic results

The original club tables are available under the Results archive, alongside
Irish Chess Union standings and reports. The older data is separate from
new editorial results. To reproduce it, run
`node site/scripts/restore-results.mjs` in a full checkout; it reads the
archived tournament exports from Git history.
