# CLAUDE.md — Codifykit Sales: install website + Android downloads

Read this first. This repository is **public**. It holds:
1. **The install website** in `site/` (plain HTML/CSS/JS, no build step), deployed by **Vercel** to
   https://codifykit-sales.vercel.app (project `codifykit-sales`, settings in `vercel.json`).
2. **GitHub Releases with the Android app.** They are published from the private code repository
   (`nihalshx/sales_codifykit`) when it tags a version, or by hand. Never build the app here.

## What the product is
Codifykit Sales is the internal sales-calling tracker of the Codifykit agency.
- **Executives** use the phone app: Android (APK from this repo's Releases) or iPhone (web app added
  to the Home Screen from Safari: https://codifykit-sales.pages.dev/m/).
- **Admin and heads** use a private website behind Cloudflare Access. Never link or describe it here.
- What it does: each executive's leads and a daily call target (default 10 calls/day, IST calendar
  day), one-tap dialling, an outcome after each call (interested, call back, not picked, wrong number,
  meeting/won), follow-up reminders. On Android it reads only call **durations** of assigned leads from
  the call log; on iPhone it estimates talk time. It **never records call audio**. Executives accept a
  tracking notice first (DPDP Act, 2023).
- Everything runs on free tiers. Cost must stay ₹0.

## How the site works
- `site/config.js` is the only place for settings (`releasesRepo`, `apkName`, `iphoneAppUrl`).
- `site/boot.js` runs before paint: adds `js` and `is-android` / `is-ios` / `is-desktop` to `<html>`,
  and redirects to the iPhone app if this page itself was added to the Home Screen.
- `site/script.js`:
  - puts the visitor's phone card first ("Your phone"), warns iPhone users outside Safari, shows a QR
    code on computers;
  - reads `api.github.com/repos/<releasesRepo>/releases` for the version, APK size and **What's new**
    (fresh on every visit; drafts and pre-releases are skipped);
  - drives the hero's live app preview (startup animation, then Today / Leads / Follow-ups /
    After-the-call screens), the step-by-step install guide, and the hero's "×" grid canvas.
- Android downloads go through **`/download`** (`api/download.js`, a tiny Vercel Function, rewritten in
  `vercel.json`). On every tap it follows GitHub's `releases/latest/download/codifykit-sales.apk`
  redirects on the server and sends the phone straight to the file host, so the newest build downloads
  without opening github.com. Keep its `REPO` in step with `site/config.js`. It must stay a redirect:
  never proxy or store the APK on Vercel.
- The page's release info is fetched fresh on every visit (no local cache).

## Rules
- Design: the app's "New style". Colours and radii from `brand/tokens.ts` only; font Outfit
  (`site/fonts`, OFL); logos in `brand/logos`. Blue hero (#4A57FF → #2E3CFF → #2430D9), white cards
  with 24px radius on #F4F4F2, pill buttons, orange (#FF804A) only for small accents.
- The phone mock-ups copy the approved app screens. Sample data must be made up: no real names,
  businesses, or phone numbers.
- Accessibility: real `<a>`/`<button>`, text contrast ≥ 4.5:1, touch targets ≥ 44px, works at
  320px wide with no sideways scrolling, respects `prefers-reduced-motion` (no autoplay, no intro).
- No trackers, no analytics, no third-party fonts or CDNs, no cookies. The only outside request is the
  GitHub API. Keep `vercel.json`'s Content-Security-Policy in step if that changes.
- No secrets in this repo, ever. Never add the app's design pack, build plan or admin screens.
- Keep it static: no framework or build step. The only server code is `api/download.js`.
