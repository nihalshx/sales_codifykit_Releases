# Codifykit Sales — app downloads

**Install page:** https://codifykit-sales.vercel.app

- **Android:** download [`codifykit-sales.apk`](https://github.com/nihalshx/sales_codifykit_Releases/releases/latest/download/codifykit-sales.apk)
  on your phone and open it.
- **iPhone:** open https://codifykit-sales.pages.dev/m/ in Safari → Share → Add to Home Screen.

---

## What's in this repository

| Path | What it is |
|---|---|
| `site/` | The install website (plain HTML, CSS and JS, no build step). Deployed by Vercel. |
| `site/config.js` | The only settings: releases repository, APK file name, iPhone app address. |
| `vercel.json` | Tells Vercel to serve `site/` as-is, plus security headers. |
| `brand/` | Design tokens, logos and the Outfit font (OFL licence). |
| Releases | The Android app. Each release attaches `codifykit-sales.apk`. |

## Publishing a new Android version

The website reads this repository's GitHub Releases, so it updates by itself.

1. **Releases → Draft a new release.**
2. Tag: the version, e.g. `v1.0.1`. Title: `Version 1.0.1`.
3. Notes: what changed, as a short list (`- Faster sign-in`). The page shows the first lines under
   **What's new**.
4. Attach the APK and name it exactly **`codifykit-sales.apk`**. The download button always points to
   `releases/latest/download/codifykit-sales.apk`, so any other name breaks it.
5. **Publish release.** Don't tick "Set as a pre-release": the page skips pre-releases and drafts.

The private code repository's "Android APK" workflow can do all of this automatically (it needs the
secret `RELEASES_TOKEN` and the variable `RELEASES_REPO` = `nihalshx/sales_codifykit_Releases`).

## Changing the website

Edit the files in `site/` and push. Vercel deploys every push: the production branch (`main`) goes to
https://codifykit-sales.vercel.app, other branches get a preview link.

To try it on your computer:

```bash
cd site && python3 -m http.server 8080
```

Then open http://localhost:8080.

`CLAUDE.md` has the rules for anyone (or any AI) editing the site.
