// Runs before the page paints: marks JS support and the visitor's platform so the right phone shows first.
(function () {
  var cfg = window.CK_CONFIG || {};
  var ua = navigator.userAgent;
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var standalone =
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

  // Someone added this page (not the app) to their iPhone Home Screen: send them to the real app.
  if (isIOS && standalone && cfg.iphoneAppUrl) {
    location.replace(cfg.iphoneAppUrl);
    return;
  }

  var root = document.documentElement;
  root.classList.add('js', isAndroid ? 'is-android' : isIOS ? 'is-ios' : 'is-desktop');
  window.CK_ENV = {
    isIOS: isIOS,
    isAndroid: isAndroid,
    // Chrome, Firefox, Edge, Opera, Google app and in-app browsers on iPhone can't add web apps the same way Safari does
    iosNotSafari: isIOS && /CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|FBAN|FBAV|Instagram|Line\/|WhatsApp/.test(ua),
  };
})();
