// Codifykit Sales install site: platform-aware install buttons, release info from GitHub,
// the live app preview, the step-by-step guide and the hero's cross grid.
(function () {
  'use strict';

  var cfg = window.CK_CONFIG || {};
  var env = window.CK_ENV || {};
  var $ = function (sel, root) {
    return (root || document).querySelector(sel);
  };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var platform = env.isAndroid ? 'android' : env.isIOS ? 'iphone' : 'desktop';

  var repo = cfg.releasesRepo;
  var apkName = cfg.apkName || 'codifykit-sales.apk';
  var apkUrl = repo ? 'https://github.com/' + repo + '/releases/latest/download/' + apkName : '#android';
  var iphoneUrl = cfg.iphoneAppUrl || '#iphone';

  function store(get, key, value) {
    try {
      if (get) return JSON.parse(sessionStorage.getItem(key) || 'null');
      sessionStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      return null;
    }
  }

  /* ---------------- Install cards, hero buttons, QR ---------------- */
  function setupInstall() {
    var apk = $('#apk');
    var pwa = $('#pwa');
    apk.href = apkUrl;
    pwa.href = iphoneUrl;

    if (platform !== 'desktop') {
      var card = document.getElementById(platform);
      card.classList.add('mine');
      card.querySelector('.badge').hidden = false;
      card.parentNode.insertBefore(card, card.parentNode.firstChild);
    }

    var pageUrl = location.origin + location.pathname;
    var addr = pageUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
    $('#qr-addr').textContent = addr;

    if (env.iosNotSafari) {
      $('#ios-other').hidden = false;
      $('#page-addr').textContent = addr;
      var copy = $('#copy-addr');
      copy.addEventListener('click', function () {
        var done = function () {
          copy.textContent = 'Copied';
        };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(pageUrl).then(done, function () {});
      });
    }

    // Hero buttons follow the visitor's phone
    var primary = $('#hero-primary');
    var label = primary.querySelector('span');
    var icon = primary.querySelector('use');
    if (platform === 'android') {
      primary.href = apkUrl;
      label.textContent = 'Download for Android';
    } else if (platform === 'iphone') {
      primary.href = env.iosNotSafari ? '#install' : iphoneUrl;
      label.textContent = 'Open the iPhone app';
      icon.setAttribute('href', '#i-iphone');
    } else {
      primary.href = '#install';
      label.textContent = 'Install on your phone';
      icon.setAttribute('href', '#i-iphone');
    }
    if (platform === 'iphone') $('#hero-meta').textContent = 'Free, nothing to download. Needs iOS 16.4 or newer.';

    // QR code of this page, for computers
    if (window.qrcode && platform === 'desktop') {
      var qr = window.qrcode(0, 'M');
      qr.addData(pageUrl);
      qr.make();
      $('#qr-code').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    }
  }

  /* ---------------- Releases from GitHub ---------------- */
  function mb(bytes) {
    return (bytes / 1048576).toFixed(1) + ' MB';
  }
  function niceDate(iso) {
    try {
      return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {
      return '';
    }
  }
  function cleanLine(s) {
    return s
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\*\*|__|`/g, '')
      .trim();
  }
  function renderNotes(body, host) {
    var lines = String(body || '')
      .split(/\r?\n/)
      .map(function (l) {
        return l.trim();
      })
      .filter(Boolean)
      .slice(0, 10);
    var ul = null;
    lines.forEach(function (line) {
      var bullet = /^[-*+]\s+/.test(line);
      var heading = /^#{1,6}\s+/.test(line);
      var text = cleanLine(line.replace(/^[-*+]\s+/, '').replace(/^#{1,6}\s+/, ''));
      if (!text) return;
      if (bullet) {
        if (!ul) {
          ul = document.createElement('ul');
          host.appendChild(ul);
        }
        var li = document.createElement('li');
        li.textContent = text;
        ul.appendChild(li);
      } else {
        ul = null;
        var p = document.createElement('p');
        if (heading) {
          var b = document.createElement('b');
          b.textContent = text;
          p.appendChild(b);
        } else p.textContent = text;
        host.appendChild(p);
      }
    });
    if (!host.childNodes.length) {
      var none = document.createElement('p');
      none.textContent = 'Fixes and improvements.';
      host.appendChild(none);
    }
  }

  function showReleases(list) {
    var meta = $('#apk-meta');
    var heroMeta = $('#hero-meta');
    var releases = (list || []).filter(function (r) {
      return r && !r.draft && !r.prerelease;
    });
    if (!releases.length) {
      meta.textContent = 'The Android app is being prepared. Check back soon.';
      if (platform === 'android') heroMeta.textContent = 'The Android app is being prepared. Check back soon.';
      return;
    }
    var latest = releases[0];
    var version = String(latest.tag_name || latest.name || '').replace(/^v/i, '');
    var asset = (latest.assets || []).filter(function (a) {
      return a.name === apkName;
    })[0];
    var line = 'Version ' + version + (asset ? ', ' + mb(asset.size) : '') + ', free';
    meta.textContent = line;
    if (platform === 'android') heroMeta.textContent = line;

    var host = $('#news-list');
    releases.slice(0, 3).forEach(function (r, i) {
      var art = document.createElement('article');
      art.className = 'card rel';
      var head = document.createElement('div');
      head.className = 'rel-v';
      var v = document.createElement('b');
      v.textContent = 'Version ' + String(r.tag_name || r.name || '').replace(/^v/i, '');
      var d = document.createElement('span');
      d.textContent = niceDate(r.published_at);
      head.appendChild(v);
      head.appendChild(d);
      if (i === 0) {
        var tag = document.createElement('em');
        tag.textContent = 'Latest';
        head.appendChild(tag);
      }
      var notes = document.createElement('div');
      notes.className = 'rel-notes';
      renderNotes(r.body, notes);
      art.appendChild(head);
      art.appendChild(notes);
      host.appendChild(art);
    });
    $('#news-all').href = 'https://github.com/' + repo + '/releases';
    $('#news').hidden = false;
  }

  function loadReleases() {
    if (!repo) return;
    var cached = store(true, 'ck-releases');
    if (cached && Date.now() - cached.t < 10 * 60 * 1000) {
      showReleases(cached.data);
      return;
    }
    fetch('https://api.github.com/repos/' + repo + '/releases?per_page=6', {
      headers: { accept: 'application/vnd.github+json' },
    })
      .then(function (r) {
        if (!r.ok) throw new Error('GitHub ' + r.status);
        return r.json();
      })
      .then(function (data) {
        var slim = (data || []).map(function (r) {
          return {
            tag_name: r.tag_name,
            name: r.name,
            body: r.body,
            draft: r.draft,
            prerelease: r.prerelease,
            published_at: r.published_at,
            assets: (r.assets || []).map(function (a) {
              return { name: a.name, size: a.size };
            }),
          };
        });
        store(false, 'ck-releases', { t: Date.now(), data: slim });
        showReleases(slim);
      })
      .catch(function () {
        /* offline or rate limited: the download link still works */
      });
  }

  /* ---------------- Live app preview ---------------- */
  var IST = 'Asia/Kolkata';
  function istParts(date) {
    var f = new Intl.DateTimeFormat('en-GB', {
      timeZone: IST,
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      hour12: false,
    });
    var out = {};
    f.formatToParts(date).forEach(function (p) {
      out[p.type] = p.value;
    });
    return out;
  }

  function setupDemo() {
    var app = $('#demo .app');
    var obj = $('#splash-obj');
    if (!app || !obj) return;

    // Extruded logo for the startup animation: 14 stacked layers, dark faces front and back
    var n = 14;
    var depth = 26;
    var html = '';
    for (var i = n - 1; i >= 0; i--) {
      var z = (-(i / (n - 1)) * depth).toFixed(1);
      var c = i === 0 || i === n - 1 ? '#0E0E10' : i < 3 ? '#F4F5FF' : '#FFFFFF';
      html +=
        '<svg viewBox="68.48 69.44 329.04 329.04" aria-hidden="true" style="transform:translateZ(' +
        z +
        'px)"><use href="#ck-mark" fill="' +
        c +
        '"/></svg>';
    }
    obj.innerHTML = html;

    // Real date and greeting, India time
    var now = new Date();
    var p = istParts(now);
    var hour = parseInt(p.hour, 10) % 24;
    $('[data-today]', app).textContent = p.weekday + ', ' + p.day + ' ' + p.month;
    $('[data-greet]', app).textContent = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    var week = $('#demo-week');
    var days = '';
    for (var k = -1; k < 5; k++) {
      var dp = istParts(new Date(now.getTime() + k * 86400000));
      var cls = k === 0 ? 'is-today' : k === -1 ? 'is-missed' : '';
      days += '<span class="' + cls + '">' + dp.weekday + '<b>' + dp.day + '</b><i></i></span>';
    }
    week.innerHTML = days;

    // Today numbers (the demo keeps count as you "log" calls)
    var state = { count: 7, conn: 5, talk: 26, lead: 0 };
    var leads = ['Sunrise Bakery', 'Green Leaf Clinic', 'Bluewave Opticals', 'Harbour Cafe', 'Metro Fitness Studio'];
    var countEl = $('#demo-count');
    var barEl = $('#demo-bar');
    function paintToday(animateFrom) {
      $('#demo-conn').textContent = state.conn;
      $('#demo-talk').textContent = state.talk + 'm';
      $('#demo-next').textContent = leads[state.lead % leads.length];
      $('#demo-out-name').textContent = leads[state.lead % leads.length];
      var met = state.count >= 10;
      var status = $('#demo-status');
      status.textContent = met ? 'Target met' : 'On track';
      barEl.style.width = Math.min(100, state.count * 10) + '%';
      if (animateFrom === undefined || reduceMotion) {
        countEl.textContent = state.count;
        return;
      }
      var start = performance.now();
      var from = animateFrom;
      var to = state.count;
      (function tick(t) {
        var k2 = Math.min(1, (t - start) / 900);
        var e = 1 - Math.pow(1 - k2, 3);
        countEl.textContent = Math.round(from + (to - from) * e);
        if (k2 < 1) requestAnimationFrame(tick);
      })(start);
    }

    var tabs = $$('.a-tabs button', app);
    function go(screen) {
      app.setAttribute('data-screen', screen);
      tabs.forEach(function (b) {
        if (b.getAttribute('data-go') === screen) b.setAttribute('aria-current', 'page');
        else b.removeAttribute('aria-current');
      });
      if (screen === 'outcome') pick('Interested');
    }
    $$('[data-go]', app).forEach(function (b) {
      b.addEventListener('click', function () {
        go(b.getAttribute('data-go'));
      });
    });

    // After the call: choose an outcome
    var opts = $$('.a-opts [role="radio"]', app);
    var remind = $('#demo-remind');
    var chosen = 'Interested';
    function pick(name) {
      chosen = name;
      opts.forEach(function (o) {
        var on = o.getAttribute('data-o') === name;
        o.setAttribute('aria-checked', on ? 'true' : 'false');
        o.tabIndex = on ? 0 : -1;
      });
      var needsDate = name === 'Interested' || name === 'Call back' || name === 'Meeting / won';
      remind.classList.toggle('off', !needsDate);
    }
    opts.forEach(function (o, idx) {
      o.addEventListener('click', function () {
        pick(o.getAttribute('data-o'));
      });
      o.addEventListener('keydown', function (e) {
        var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        var next = opts[(idx + d + opts.length) % opts.length];
        pick(next.getAttribute('data-o'));
        next.focus();
      });
    });
    $('[data-save]', app).addEventListener('click', function () {
      var before = state.count;
      state.count += 1;
      if (chosen !== 'Not picked' && chosen !== 'Wrong number') {
        state.conn += 1;
        state.talk += 4;
      }
      state.lead += 1;
      go('today');
      paintToday(before);
    });

    // Startup animation, then the Today screen counts up
    var bootTimer;
    function boot() {
      app.classList.add('booted');
      paintToday(0);
    }
    function play() {
      clearTimeout(bootTimer);
      go('today');
      app.classList.remove('booted', 'play');
      countEl.textContent = '0';
      barEl.style.width = '0%';
      void app.offsetWidth; // restart the CSS animations
      app.classList.add('play');
      bootTimer = setTimeout(boot, 4700);
    }
    paintToday();
    if (reduceMotion) app.classList.add('booted');
    else play();
    $('#replay').addEventListener('click', play);
  }

  /* ---------------- Step-by-step guide ---------------- */
  function setupGuide() {
    var section = $('#guide');
    var phone = $('.phone-guide', section);
    if (!section || !phone) return;
    var screen = $('.phone-screen', phone);
    var tap = $('#tap');
    var seg = $('.seg', section);
    var tabBtns = $$('[role="tab"]', seg);
    var playBtn = $('#g-play');
    var progress = $('#g-progress');
    var count = $('#g-count');
    var TARGETS = {
      android: { 1: '.g-mini-btn', 2: '.g-open', 3: '.g-toggle', 4: '.g-install', 5: '.g-ck .g-appicon' },
      iphone: { 1: '.g-mini-btn', 2: '.g-share-btn', 3: '.g-share-list .hl', 4: '.g-add-btn', 5: '.g-allow' },
    };
    var st = { set: platform === 'iphone' ? 'iphone' : 'android', step: 1, paused: reduceMotion, inView: false };
    var timer = null;

    // Where to tap, from layout offsets (ignores the slide-in transforms, so it is right mid-animation)
    function placeTap() {
      var set = $('.g-set[data-set="' + st.set + '"]', phone);
      var scr = $('.g-scr[data-step="' + st.step + '"]', set);
      var target = scr && $(TARGETS[st.set][st.step], scr);
      tap.classList.remove('show');
      if (!target) return;
      var x = 0;
      var y = 0;
      for (var el = target; el && el !== set; el = el.offsetParent) {
        x += el.offsetLeft;
        y += el.offsetTop;
      }
      var s = parseFloat(getComputedStyle(phone).getPropertyValue('--s')) || 1;
      tap.style.left = (x + target.offsetWidth / 2) * s + 'px';
      tap.style.top = (y + target.offsetHeight / 2) * s + 'px';
      void tap.offsetWidth;
      tap.classList.add('show');
    }

    function render() {
      $$('.g-set', phone).forEach(function (s) {
        s.hidden = s.getAttribute('data-set') !== st.set;
      });
      $$('.g-set[data-set="' + st.set + '"] .g-scr', phone).forEach(function (s) {
        s.classList.toggle('on', Number(s.getAttribute('data-step')) === st.step);
      });
      tabBtns.forEach(function (t) {
        var on = t.id === 'tab-' + st.set;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      seg.setAttribute('data-on', st.set);
      $$('#panel-' + st.set + ' .g-list button', section).forEach(function (b) {
        if (Number(b.getAttribute('data-i')) === st.step) b.setAttribute('aria-current', 'step');
        else b.removeAttribute('aria-current');
      });
      progress.style.width = st.step * 20 + '%';
      count.textContent = 'Step ' + st.step + ' of 5';
      requestAnimationFrame(placeTap);
    }

    function schedule() {
      clearTimeout(timer);
      if (st.paused || !st.inView) return;
      timer = setTimeout(function () {
        st.step = st.step % 5 + 1;
        render();
        schedule();
      }, 3800);
    }
    function setPaused(p) {
      st.paused = p;
      playBtn.classList.toggle('paused', p);
      playBtn.setAttribute('aria-label', p ? 'Play the walkthrough' : 'Pause the walkthrough');
      schedule();
    }

    $$('.g-list button', section).forEach(function (b) {
      b.addEventListener('click', function () {
        st.step = Number(b.getAttribute('data-i'));
        render();
        setPaused(true);
      });
    });
    tabBtns.forEach(function (t, i) {
      t.addEventListener('click', function () {
        st.set = t.id.replace('tab-', '');
        st.step = 1;
        render();
        schedule();
      });
      t.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        var other = tabBtns[(i + 1) % tabBtns.length];
        other.click();
        other.focus();
      });
    });
    playBtn.addEventListener('click', function () {
      setPaused(!st.paused);
    });
    window.addEventListener('resize', function () {
      requestAnimationFrame(placeTap);
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(
        function (entries) {
          st.inView = entries[0].isIntersecting;
          schedule();
        },
        { threshold: 0.35 }
      ).observe(phone);
    }
    setPaused(st.paused);
    render();
  }

  /* ---------------- Hero cross grid (from the app's login screen) ---------------- */
  function setupGrid() {
    var cv = $('.hero-grid');
    var hero = $('.hero');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    var LOGO =
      'M357.45 119.52A144.84 144.84 0 1 0 150.55 322.27L185.84 286.97A94.93 94.93 0 1 1 322.15 154.82ZM184.68 288.05L287.17 185.56L322.43 220.81L255.19 288.05L324.35 357.22L289.1 392.47Z';
    var D, W, H, cols, rows, mask, seed, cx, cy, raf, visible = true;

    function setup() {
      var wide = window.innerWidth >= 960;
      D = wide ? 18 : 15;
      W = hero.clientWidth;
      H = hero.clientHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / D);
      rows = Math.ceil(H / D);
      var size = wide ? Math.min(cols * 0.5, rows * 0.82) : Math.min(cols, rows) * 0.72;
      var LX = wide ? 0.97 : 1.2;
      var LY = wide ? 0.25 : 0;
      var ox = (cols - size) * LX;
      var oy = (rows - size) * LY;
      cx = ox + size / 2;
      cy = oy + size / 2;
      var off = document.createElement('canvas');
      off.width = cols;
      off.height = rows;
      var o = off.getContext('2d');
      if ('filter' in o) o.filter = 'blur(0.5px)';
      o.translate(ox, oy);
      o.scale(size / 329.04, size / 329.04);
      o.translate(-68.48, -69.44);
      o.fillStyle = '#fff';
      o.fill(new Path2D(LOGO));
      var d = o.getImageData(0, 0, cols, rows).data;
      mask = new Float32Array(cols * rows);
      seed = new Float32Array(cols * rows);
      for (var i = 0; i < cols * rows; i++) {
        mask[i] = d[i * 4 + 3] / 255;
        seed[i] = Math.random();
      }
    }

    var sm = function (a, b, x) {
      var t = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };
    var SEG = 6;
    var CYC = SEG * 3;
    var t0 = performance.now();
    function cross(x, y, s) {
      ctx.moveTo(x - s, y - s);
      ctx.lineTo(x + s, y + s);
      ctx.moveTo(x + s, y - s);
      ctx.lineTo(x - s, y + s);
    }
    function frame(now) {
      // Starts on the logo shape, then cycles: logo → ripple → diagonal sweep
      var t = reduceMotion ? SEG * 1.5 : (now - t0) / 1000 + SEG * 0.85;
      var u = t % CYC;
      var segI = Math.floor(u / SEG);
      var fr = u % SEG;
      var fade = sm(SEG - 1.6, SEG, fr);
      var w = [0, 0, 0];
      w[segI] += 1 - fade;
      w[(segI + 1) % 3] += fade;
      var ease = sm(0, SEG, fr);
      ctx.clearRect(0, 0, W, H);
      var base = [[], [], [], []];
      var hot = [[], [], [], [], [], []];
      var reach = Math.hypot(cols, rows);
      var sweep = -10 + ease * (cols * 0.6 + rows + 20);
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var i = r * cols + c;
          var band = Math.exp(-Math.pow(c * 0.6 + r - sweep, 2) / 10);
          var logo = mask[i] * (0.82 + 0.18 * Math.sin(t * 1.4));
          var dist = Math.hypot(c - cx, r - cy);
          var rip = Math.pow(Math.max(0, Math.cos(dist * 0.42 - u * 1.6)), 6) * Math.exp(-dist / (reach * 0.28));
          var v = Math.min(1, w[0] * band + w[1] * logo + w[2] * rip);
          if (v > 0.12) {
            hot[Math.min(5, Math.floor(v * 6))].push(c, r, v);
            continue;
          }
          var tw = Math.pow(0.5 + 0.5 * Math.sin(t * (0.5 + seed[i]) + seed[i] * 40), 18);
          base[Math.min(3, Math.floor(tw * 4))].push(c, r);
        }
      }
      ctx.lineCap = 'round';
      for (var b = 0; b < 4; b++) {
        var arr = base[b];
        if (!arr.length) continue;
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.07 + b * 0.09).toFixed(3) + ')';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (var k = 0; k < arr.length; k += 2) cross(arr[k] * D + D / 2, arr[k + 1] * D + D / 2, D * 0.16);
        ctx.stroke();
      }
      for (var h = 0; h < 6; h++) {
        var hr = hot[h];
        if (!hr.length) continue;
        ctx.strokeStyle = 'rgba(255,128,74,' + (0.25 + h * 0.15).toFixed(3) + ')';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (var q = 0; q < hr.length; q += 3) cross(hr[q] * D + D / 2, hr[q + 1] * D + D / 2, D * (0.17 + 0.07 * hr[q + 2]));
        ctx.stroke();
      }
      if (!reduceMotion && visible && !document.hidden) raf = requestAnimationFrame(frame);
      else raf = null;
    }
    function start() {
      if (!raf) raf = requestAnimationFrame(frame);
    }

    setup();
    start();
    var lastW = window.innerWidth;
    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        // Phones fire resize when the address bar hides; only rebuild on real width changes
        if (window.innerWidth === lastW && Math.abs(hero.clientHeight - H) < 80) return;
        lastW = window.innerWidth;
        setup();
        if (reduceMotion) frame(performance.now());
      }, 150);
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start();
      }).observe(hero);
    }
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) start();
    });
  }

  function init() {
    setupInstall();
    loadReleases();
    setupDemo();
    setupGuide();
    setupGrid();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
