# Malahide Chess Club

The club site lists meeting times, tournament details, past results and the Lichess daily puzzle.

```sh
npm --prefix my-react-app ci
npm --prefix my-react-app start
CI=true npm --prefix my-react-app test -- --watchAll=false
```

## Publishing

The source repository stays private. GitHub Pages serves the compiled site from the root of `main` in the separate public `soggyfox/malahidechessclub-site` repository.

```sh
PUBLIC_URL=. GENERATE_SOURCEMAP=false CI=true npm --prefix my-react-app run build
```

In the public deployment checkout, replace `index.html`, `knight.svg`, `robots.txt` and the `static/` directory with the corresponding files from `my-react-app/build/`. Keep `.nojekyll`. Commit and push the generated files only; do not copy source, source maps or history from the private repository.

## Custom domain

Verify `malahidechessclub.com` in the GitHub account's Pages settings using the TXT record GitHub provides, then set it as the custom domain in the public deployment repository's Pages settings. In Namecheap Advanced DNS, replace the parking CNAME and apex URL redirect as follows. Leave unrelated DNS records in place.

| Type | Host | Value |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `soggyfox.github.io` |

Once GitHub Pages accepts the DNS records and issues a certificate, enable **Enforce HTTPS**. Until then, use `https://soggyfox.github.io/malahidechessclub-site/`.

Tournament entry and payment links should be added only once the organiser publishes an official registration page. Chess-Results blocks embedding, so the standings open on Chess-Results instead.
