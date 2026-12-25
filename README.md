# Lexi Sinclaire

The live website at https://lexisinclaire.com/, hosted on GitHub Pages.

This repository is built, not edited: every file here is copied from the working folders by
`sites/PinkStone-web/_tools/assemble.py`, which also rewrites the links between the sites. Change the
working folder, run the script, then commit and push. Only website files are in this repository.

## First publish

1. On GitHub, create an empty repository (no README, no license).
   Or reuse her old repository (`LexiSinclaire_web`): push there, set the custom domain, and GitHub sends the
   old github.io address to the new domain by itself.
2. In this folder:

   ```powershell
   git add .
   git commit -m "Publish Lexi Sinclaire"
   git remote add origin https://github.com/<your-username>/<repository>.git
   git push -u origin main
   ```

3. Repository Settings > Pages > Build and deployment: Deploy from a branch, `main`, `/ (root)`.
4. Same page, Custom domain: `lexisinclaire.com` (already in `CNAME`). Then add the DNS records below.
5. When the DNS check passes, tick Enforce HTTPS.
6. Google: add the domain in Search Console (https://search.google.com/search-console), verify it with
   the DNS record it gives you, and submit `https://lexisinclaire.com/sitemap.xml`. Use URL Inspection on the
   home page to ask for a first crawl.
7. Bing (also feeds DuckDuckGo and Yahoo): in Bing Webmaster Tools (https://www.bing.com/webmasters),
   import the site from Search Console, or add it and submit the same sitemap.

## DNS at the domain registrar

| Type | Name | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| AAAA | @ | 2606:50c0:8000::153, 2606:50c0:8001::153, 2606:50c0:8002::153, 2606:50c0:8003::153 (one record each) |
| CNAME | www | `<your-username>.github.io` |

Verify the domain in your GitHub account settings (Pages > Add a domain) so no one else can claim it.

## Later updates

Run `uv run _tools/assemble.py` in `sites/PinkStone-web/`, then here: `git add .`, `git commit`,
`git push`. The script keeps `.git` and rebuilds everything else.
