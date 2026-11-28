// The only settings the page needs. Change them here, nowhere else.
window.CK_CONFIG = {
  // Public repository whose GitHub Releases hold the Android app.
  // Every release must attach the APK with this exact file name: codifykit-sales.apk
  releasesRepo: 'nihalshx/sales_codifykit_Releases',
  apkName: 'codifykit-sales.apk',
  // The download button. /download (api/download.js) sends the newest release's APK straight to the phone.
  downloadUrl: '/download',
  // The iPhone web app (stays on Cloudflare Pages with the rest of the system)
  iphoneAppUrl: 'https://codifykit-sales.pages.dev/m/',
};
