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

The password-protected portal runs on a separate Cloudflare Worker at
`https://admin.malahidechessclub.com/secret/admin` after deployment. It is not
linked from the public site, and club editors do not need a GitHub account.
The portal accepts JPG, PNG and WebP photos, upcoming events with an ICU
signup link or PDF (or both), and past standings links from Chess-Results.
Approved submissions trigger the ordinary Pages workflow.

Club stories are unlisted, not private. Anyone with the direct public link can
read them, but the story index and individual stories are omitted from
navigation and marked `noindex`. To create or edit a dated story, open the same
path directly on the admin hostname and sign in. The editor is not linked from
the dashboard. Saves go through the ordinary Pages publishing workflow and
become publicly readable after a successful deployment.

### Deploying the private portal

Cloudflare must manage the Worker custom domain. The club domain currently uses
registrar nameservers, so configure an applicable Cloudflare DNS setup before
deploying. Preserve the existing GitHub Pages and mail records; this deployment
does not require changing where the public site is hosted.

Add these as **Actions secrets** in the source `soggyfox/chessClub` repository
under Settings → Secrets and variables → Actions:

| Secret | Value |
| --- | --- |
| `ADMIN_PASSWORD` | Unique, strong club password of at least 20 characters. |
| `SESSION_SECRET` | Independently generated random secret of at least 32 characters. |
| `PUBLISH_TOKEN` | Fine-grained GitHub token restricted to `soggyfox/malahidechessclub-site` with Contents write access. |
| `CLOUDFLARE_API_TOKEN` | Token restricted to the Cloudflare account and zone, with permission to deploy Workers and manage their custom domain. |
| `CLOUDFLARE_ACCOUNT_ID` | ID of the account hosting the Worker. |

Run **Deploy private club admin** from `main` in the source repository and
turn off the dry-run option when the secrets and zone are ready. Wrangler
installs the three application secrets as encrypted Worker bindings. Never
commit them or enter them into chat. When rotating the admin password,
rotate `SESSION_SECRET` too and redeploy to revoke active sessions.

For local development with Node 24, install dependencies in both `site/`
and `site/admin-worker/`, set dummy bindings in an ignored
`site/admin-worker/.dev.vars`, and run `npm --prefix site/admin-worker run dev`.
Use `npm --prefix site/admin-worker test` to verify the portal without any
secrets or live GitHub writes.

## Historic results

The original club tables are available under the Results archive, alongside
Irish Chess Union standings and reports. The older data is separate from
new editorial results. To reproduce it, run
`node site/scripts/restore-results.mjs` in a full checkout; it reads the
archived tournament exports from Git history.
