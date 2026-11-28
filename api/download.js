// GET /download → the newest Android build, downloaded straight away.
//
// Follows GitHub's "latest release" redirects on the server and sends the phone directly to the file
// host (objects.githubusercontent.com). The browser never opens github.com, so the GitHub app and
// in-app browsers can't get in the way, and a new release is picked up the moment it is published.
// Nothing is stored and the file isn't proxied: this costs one tiny function call per download.

const REPO = 'nihalshx/sales_codifykit_Releases'; // keep in step with site/config.js
const APK = 'codifykit-sales.apk';
const LATEST = `https://github.com/${REPO}/releases/latest/download/${APK}`;

const isGitHubHost = (host) => host === 'github.com' || host.endsWith('.githubusercontent.com');

async function resolveFileUrl() {
  let url = LATEST;
  for (let hop = 0; hop < 5; hop++) {
    const res = await fetch(url, {
      method: 'HEAD',
      redirect: 'manual',
      headers: { 'user-agent': 'codifykit-sales-download' },
      signal: AbortSignal.timeout(6000),
    });
    const location = res.headers.get('location');
    if (res.status < 300 || res.status >= 400 || !location) break;
    const next = new URL(location, url);
    if (next.protocol !== 'https:' || !isGitHubHost(next.hostname)) break;
    url = next.toString();
    if (next.hostname !== 'github.com') return url; // reached the file host
  }
  return null;
}

module.exports = async (req, res) => {
  let target = LATEST;
  try {
    target = (await resolveFileUrl()) || LATEST;
  } catch (e) {
    // GitHub slow or unreachable: fall back to its own redirect, which still downloads
  }
  res.statusCode = 302;
  res.setHeader('Location', target);
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.end();
};
