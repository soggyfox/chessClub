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

The password-protected portal runs on Cloudflare Workers at
`https://malahide-chess-club-admin.<account-subdomain>.workers.dev/admin`.
Once the publishing repository's `ADMIN_URL` variable is set, the public
`https://malahidechessclub.com/admin` page forwards there. It is not linked
from the public site, and club editors do not need a GitHub account.
The portal accepts JPG, PNG and WebP photos, upcoming events with an ICU
signup link or PDF (or both), and past standings links from Chess-Results.
**Home page** and **Club Night** open forms for updating the public headline,
welcome text, meeting times, venue and contact. Editors enter plain text,
not HTML, and upload photos directly from the dashboard.
Approved submissions trigger the ordinary Pages workflow.

Club stories are unlisted, not private. Anyone with the direct public link can
read them, but the story index and individual stories are omitted from
navigation and marked `noindex`. The story editor is also unlisted: open
`/admin/drama` directly on the admin Worker and sign in to create or edit a
dated story. On a story's admin page, the smiley button opens the **React**
picker. Admins can choose one reaction per story per sign-in (emojis or white
and black chess pieces). Choosing another replaces it; choosing it again removes
it. Admins can also post anonymous comments under a consistent generated alias.
Comments are limited to 200 characters and cannot be deleted from the admin panel.
Reactions and comments are saved with
the story in `content/stories.json` and shown read-only on the public
story page. Choose **Media** on the dashboard to add or edit Instagram
post or reel links and YouTube watch, Shorts, or share links. Instagram posts
are embedded, and uploaded club photos appear below them, at
`https://malahidechessclub.com/media/` (`/videos/` and `/gallery/` redirect there). Saves go through the ordinary Pages
publishing workflow and become readable after a successful deployment.

### Deploying the private portal

The Worker runs on its `workers.dev` address, so DNS stays at Namecheap and
GitHub Pages keeps serving the public site. Requests outside `/admin` on the
Worker redirect to `https://malahidechessclub.com`.

To serve the portal at `malahidechessclub.com/admin` instead, move the zone to
Cloudflare first. Copy and verify the existing DNS records, including the
GitHub Pages addresses and mail records, and keep mail records DNS-only. Proxy
the web records with **Full (strict)** TLS, set `workers_dev` to `false`, and
add the route shown in `site/admin-worker/wrangler.jsonc`. Monitor the GitHub
Pages origin certificate afterwards, since proxying can interfere with renewal.

Add these as [Actions secrets](https://github.com/soggyfox/chessClub/settings/secrets/actions)
in the source `soggyfox/chessClub` repository. A repository administrator can
open this settings page:

| Secret | Value |
| --- | --- |
| `ADMIN_PASSWORD` | Unique, strong club password. |
| `SESSION_SECRET` | Independently generated random secret used to sign admin sessions. |
| `PUBLISH_TOKEN` | Fine-grained GitHub token restricted to `soggyfox/malahidechessclub-site` with Contents write access. |
| `CLOUDFLARE_API_TOKEN` | Cloudflare **Edit Cloudflare Workers** template token, restricted to the club's account. |
| `CLOUDFLARE_ACCOUNT_ID` | ID of the account hosting the Worker. |

Run **Deploy private club admin** from `main` in the source repository and
turn off the dry-run option when the secrets are ready. Wrangler
installs the three application secrets as encrypted Worker bindings. Never
commit them or enter them into chat. When rotating the admin password,
rotate `SESSION_SECRET` too and redeploy to revoke active sessions.
The publishing repository must have `content/videos.json` and
`content/site-copy.json` and copy them into `source/site/content/` in its
Pages workflow before deploying the Worker. After the first deployment, set
the Worker's `https://…workers.dev` origin as the `ADMIN_URL` Actions variable
in `soggyfox/malahidechessclub-site` and run its publishing workflow. Until
then, the public `/admin` path shows an availability notice and does not
accept passwords. After deployment, verify `/admin` shows the login over
HTTPS, `/media/` is in public navigation, and `/drama/` stays unlisted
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
