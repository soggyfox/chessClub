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

The password-protected portal runs at `https://malahidechessclub.com/admin`
after the Cloudflare Worker is deployed. It is not linked from the public
site, and club editors do not need a GitHub account.
The portal accepts JPG, PNG and WebP photos, upcoming events with an ICU
signup link or PDF (or both), and past standings links from Chess-Results.
**Home page** and **Club Night** open forms for updating the public headline,
welcome text, meeting times, venue and contact. Editors enter plain text,
not HTML, and upload photos directly from the dashboard.
Approved submissions trigger the ordinary Pages workflow.

Club stories are unlisted, not private. Anyone with the direct public link can
read them, but the story index and individual stories are omitted from
navigation and marked `noindex`. Sign in to `/admin` and choose **Club Drama**
to create or edit a dated story. Choose **Videos** to add or edit YouTube
watch, Shorts, or share links. Videos are listed publicly at
`https://malahidechessclub.com/videos/`. Saves go through the ordinary Pages
publishing workflow and become readable after a successful deployment.

### Deploying the private portal

The Worker uses a path-based route on the club's existing domain. Cloudflare
requires an active zone and a proxied DNS record for `malahidechessclub.com`.
Before changing nameservers, copy and verify the existing DNS records, including
the GitHub Pages addresses and mail records. Keep mail records DNS-only.
When enabling the proxy on the web records for `malahidechessclub.com`, use
**Full (strict)** TLS with the existing valid GitHub Pages certificate. The
Worker handles `/admin` and its subpaths; GitHub Pages remains the origin for
the public site, including `/drama`. No admin subdomain is needed. Monitor
the GitHub Pages origin certificate after enabling the proxy, since proxying
can interfere with Pages certificate renewal.

Add these as [Actions secrets](https://github.com/soggyfox/chessClub/settings/secrets/actions)
in the source `soggyfox/chessClub` repository. A repository administrator can
open this settings page:

| Secret | Value |
| --- | --- |
| `CHESS_ADMIN_PASS` | Unique, strong club password of at least 20 characters. |
| `SESSION_SECRET` | Independently generated random secret of at least 32 characters. |
| `PUBLISH_TOKEN` | Fine-grained GitHub token restricted to `soggyfox/malahidechessclub-site` with Contents write access. |
| `CLOUDFLARE_API_TOKEN` | Token restricted to the Cloudflare account and club zone, with Workers Scripts Edit, Workers Routes Edit, and Zone Read permissions. |
| `CLOUDFLARE_ACCOUNT_ID` | ID of the account hosting the Worker. |

Set the club password with `gh secret set CHESS_ADMIN_PASS --repo soggyfox/chessClub`
and enter the password at the prompt. The Worker does not use any existing
`ADMIN_PASSWORD` secret.

Run **Deploy private club admin** from `main` in the source repository and
turn off the dry-run option when the secrets and zone are ready. Wrangler
installs the three application secrets as encrypted Worker bindings. Never
commit them or enter them into chat. When rotating the admin password,
rotate `SESSION_SECRET` too and redeploy to revoke active sessions.
The publishing repository must have `content/videos.json` and
`content/site-copy.json` and copy them into `source/site/content/` in its
Pages workflow before deploying the Worker. Until the Worker is deployed,
the public `/admin` path shows an availability notice and does not
accept passwords. After deployment, verify `/admin` shows the login over
HTTPS, `/videos/` is in public navigation, and `/drama/` stays unlisted
and marked `noindex`.

For local development with Node 24, install dependencies in both `site/`
and `site/admin-worker/`, set dummy bindings in an ignored
`site/admin-worker/.dev.vars`, and run
`npm --prefix site/admin-worker run dev -- --infer-origin-from-routes=false --upstream-protocol=http`.
Open `/admin` on the loopback URL printed by Wrangler.
Use `npm --prefix site/admin-worker test` to verify the portal without any
secrets or live GitHub writes.

## Historic results

The original club tables are available under the Results archive, alongside
Irish Chess Union standings and reports. The older data is separate from
new editorial results. To reproduce it, run
`node site/scripts/restore-results.mjs` in a full checkout; it reads the
archived tournament exports from Git history.
