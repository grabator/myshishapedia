/*
 * MyShishapedia - aplikacija u browseru.
 *
 * Svaka stranica je gotov HTML (pravi ga build.mjs), pa ovaj fajl NE crta sadržaj,
 * nego ga samo "oživi": dim, nargila, animacije, pretraga i filteri, meni,
 * prekidač jezika, provjera godina, prelazi između stranica i email u footeru.
 *
 * Koja je stranica otvorena piše na <body data-page="..." data-id="...">,
 * a jezik na <html lang="...">.
 *
 * Ovisi o: strings.js, data/*.js, illustrations.js, effects.js, views.js, pages.js.
 */
(function () {
  'use strict';

  var MSP = window.MSP;
  var root = document.documentElement;
  MSP.lang = MSP.LANGS.indexOf(root.lang) !== -1 ? root.lang : 'bs';

  var V = MSP.V;
  var t = MSP.t;
  var FX = MSP.Effects;
  var Field = FX.Field;

  var AGE_KEY = 'msp-age-ok';
  var LANG_KEY = 'msp-lang';
  var VEIL_KEY = 'msp-veil';

  var page = document.body.getAttribute('data-page') || 'notfound';
  var pageId = document.body.getAttribute('data-id') || '';

  var els = {
    root: root,
    app: document.getElementById('app'),
    header: document.getElementById('site-header'),
    main: document.getElementById('main'),
    footer: document.getElementById('site-footer'),
    gate: document.getElementById('age-gate'),
    skip: document.getElementById('skip-link'),
    loader: document.getElementById('loader')
  };

  var cleanups = [];
  function cleanup(fn) { if (typeof fn === 'function') cleanups.push(fn); }

  function storageGet(store, key) {
    try { return window[store].getItem(key); } catch (e) { return null; }
  }
  function storageSet(store, key, value) {
    try { window[store].setItem(key, value); } catch (e) { /* storage nije dostupan */ }
  }

  function smooth() { return FX.reducedMotion() ? 'auto' : 'smooth'; }

  /* ------------------------------------------------------------------ */
  /* Provjera godina i nargila                                           */
  /* ------------------------------------------------------------------ */

  function isAgeOk() { return root.classList.contains('age-ok'); }

  /** Pokreće fn odmah ako je provjera godina prošla, inače kad prođe. */
  function whenAgeOk(fn) {
    if (isAgeOk()) {
      var result = fn();
      return typeof result === 'function' ? result : function () {};
    }
    var cancelled = false;
    var inner = null;
    function onOk() { if (!cancelled) inner = fn(); }
    document.addEventListener('msp:age-ok', onOk, { once: true });
    return function () {
      cancelled = true;
      document.removeEventListener('msp:age-ok', onOk);
      if (typeof inner === 'function') inner();
    };
  }

  function startHookah(scope, th, opts) {
    var stage = scope && scope.querySelector('[data-hookah]');
    if (!stage) return;
    opts = opts || {};
    var stopAll = whenAgeOk(function () {
      // Sastojci padaju u posudu tek kad se nargila vidi (na mobitelu je ispod teksta),
      // da animacija ne prođe van ekrana.
      if (opts.whenVisible && 'IntersectionObserver' in window) {
        var inner = null;
        var io = new IntersectionObserver(function (en) {
          if (!en[0].isIntersecting) return;
          io.disconnect();
          inner = begin();
        }, { threshold: 0.2 });
        io.observe(stage);
        return function () { io.disconnect(); if (inner) inner(); };
      }
      return begin();
    });
    function begin() {
      stage.classList.add('is-started');
      var stop = FX.hookah(stage, {
        button: scope.querySelector('.pull'),
        meter: scope.querySelector('.pull__meter'),
        colors: th.smoke,
        introDelay: opts.introDelay,
        bowlSmoke: opts.bowlSmoke
      });
      var stopDrop = opts.dropAt ? FX.bowlDrop(stage, th.smoke, opts.dropAt) : function () {};
      return function () { stop(); stopDrop(); };
    }
    cleanup(stopAll);
    return stopAll;
  }

  /** Dim iz uglja u zaglavlju podstranice. */
  function heroSmoke() {
    var coal = els.main.querySelector('.phero__coal, .contact__coal');
    if (!coal || FX.reducedMotion()) return;
    cleanup(whenAgeOk(function () {
      if (!Field.ready) return null;
      var id = Field.addEmitter({
        anchor: coal, point: [0.5, 0.25], rate: 5, r1: [50, 120], life: [2.6, 4.4], speed: [26, 50], alpha: 0.2, turb: 50, buoy: 16
      });
      return function () { Field.removeEmitter(id); };
    }));
  }

  /** Mijenja boje stranice uživo (koristi mikser). */
  function applyTheme(theme) {
    var style = root.style;
    Object.keys(V.THEME_VARS).forEach(function (v) { style.setProperty(v, theme[V.THEME_VARS[v]]); });
    root.setAttribute('data-scheme', theme.scheme);
    style.colorScheme = theme.scheme;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme.bg);
    if (Field.ready) Field.setColors(theme.smoke);
  }

  /** Zamijeni adresu (npr. ?korak=3 ili ?a=..&b=..) bez ponovnog učitavanja. */
  function replaceUrl(search) {
    try { history.replaceState(history.state, '', location.pathname + (search || '') + location.hash); } catch (e) { /* ignore */ }
  }

  function currentTheme() {
    if (page === 'flavor') return V.themeFor(V.flavorById(pageId));
    return V.themeFor(null);
  }

  /** Boje dima stranice (build ih upiše na <body data-smoke>, npr. za kolekcije i recepte). */
  function pageSmoke() {
    var s = document.body.getAttribute('data-smoke');
    return s ? s.split(',') : currentTheme().smoke;
  }

  /* ------------------------------------------------------------------ */
  /* Kontekst za pages.js                                                */
  /* ------------------------------------------------------------------ */

  var ctx = {
    els: els,
    page: page,
    id: pageId,
    cleanup: cleanup,
    whenAgeOk: whenAgeOk,
    startHookah: startHookah,
    heroSmoke: heroSmoke,
    applyTheme: applyTheme,
    replaceUrl: replaceUrl,
    params: function () { return new URLSearchParams(location.search); }
  };
  MSP.App = ctx;

  /* ------------------------------------------------------------------ */
  /* Početna i 404: pretraga i filteri                                   */
  /* ------------------------------------------------------------------ */

  var catalog = { query: '', tag: null };

  function filteredFlavors() {
    return V.flavors().filter(function (f) {
      if (catalog.tag && (f.tags || []).indexOf(catalog.tag) === -1) return false;
      return V.matchesQuery(f, catalog.query);
    });
  }

  /**
   * Početna i 404 ne prikazuju sve okuse: bez pretrage izbor (V.homePicks), a uz pretragu ili tag
   * najviše HOME_PICKS rezultata i dugme koje vodi na stranicu svih okusa sa istom pretragom.
   */
  function updateGrid() {
    var grid = document.getElementById('flavor-grid');
    if (!grid) return;
    var list = filteredFlavors();
    var filtering = !!(V.normalize(catalog.query) || catalog.tag);
    grid.innerHTML = V.gridItems(filtering ? list.slice(0, V.HOME_PICKS) : V.homePicks());
    document.getElementById('catalog-count').textContent = MSP.plural('home.count', list.length);
    document.getElementById('catalog-empty').hidden = list.length > 0;
    var more = document.getElementById('catalog-more');
    if (more) {
      var qs = [];
      if (catalog.query) qs.push('q=' + encodeURIComponent(catalog.query));
      if (catalog.tag) qs.push('tag=' + encodeURIComponent(catalog.tag));
      more.setAttribute('href', V.url('flavors') + (qs.length ? '?' + qs.join('&') : ''));
      document.getElementById('catalog-more-text').textContent = filtering
        ? MSP.plural('home.showResults', list.length)
        : t('home.showAll', { n: list.length });
      // uz pretragu dugme ima smisla tek kad ima više rezultata nego što stane (na mobitelu 4)
      more.parentNode.hidden = filtering && list.length <= 4;
    }
  }

  function scrollToCatalog() {
    var target = document.getElementById('svi-okusi');
    if (target) target.scrollIntoView({ behavior: smooth(), block: 'start' });
  }

  function bindCatalog() {
    var form = document.getElementById('search-input-form');
    var input = document.getElementById('search-input');
    var clear = document.getElementById('search-input-clear');
    var filters = document.getElementById('filters');
    var catInput = document.getElementById('catalog-q');
    if (!input || !filters) return;

    var live = document.getElementById('search-input-live');
    // u polju, lijevo od dugmeta: koliko okusa nađe ("58 okusa"), od 2 slova
    function updateLive(q) {
      if (!live) return;
      var qq = q.trim();
      if (V.normalize(qq).replace(/ /g, '').length < 2) { live.textContent = ''; form.classList.remove('has-live'); return; }
      var n = V.flavors().filter(function (f) { return V.matchesQuery(f, qq); }).length;
      live.textContent = MSP.plural('home.count', n);
      live.classList.toggle('is-none', !n);
      form.classList.add('has-live');
    }

    // gornja pretraga i pretraga iznad okusa su ista pretraga
    function setQuery(q) {
      catalog.query = q;
      clear.hidden = !q;
      if (input.value !== q) input.value = q;
      if (catInput && catInput.value !== q) catInput.value = q;
      updateLive(q);
      updateGrid();
    }

    input.addEventListener('input', function () { setQuery(input.value); });
    if (catInput) {
      catInput.addEventListener('input', function () { setQuery(catInput.value); });
      document.getElementById('catalog-q-form').addEventListener('submit', function (e) {
        e.preventDefault();
        if (FX.isMobile()) catInput.blur();
      });
    }
    clear.addEventListener('click', function () {
      input.value = '';
      setQuery('');
      input.focus();
    });
    // Enter, "Idi" na tastaturi ili dugme sa lupom: stranica svih okusa sa tom pretragom (tamo su i filteri)
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = input.value.trim();
      if (!q) { input.focus(); return; }
      input.blur();
      location.href = V.url('flavors') + '?q=' + encodeURIComponent(q);
    });
    filters.addEventListener('click', function (e) {
      var btn = e.target.closest('.chip');
      if (!btn) return;
      var tag = btn.getAttribute('data-tag') || null;
      catalog.tag = catalog.tag === tag ? null : tag;
      filters.querySelectorAll('.chip').forEach(function (b) {
        var active = (b.getAttribute('data-tag') || null) === catalog.tag;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      updateGrid();
    });
    document.getElementById('empty-reset').addEventListener('click', function () {
      catalog.tag = null;
      input.value = '';
      filters.innerHTML = V.filters(null);
      setQuery('');
      input.focus();
    });

    // pretraga poslana sa 404 stranice (bez JavaScripta): /bs/?q=menta
    var q = ctx.params().get('q');
    if (q) {
      input.value = q;
      setQuery(q);
      window.setTimeout(scrollToCatalog, 80);
    }
  }

  /**
   * Početna: "rastavljena" nargila. Dijelovi nargile (glava, tacna, stub, vaza, crijevo) su posebne
   * SVG grupe pa se mogu razmaknuti:
   *   - ulazak: nargila se pojavi rastavljena, uz svaki dio natpis šta radi; dok se linije iscrtaju,
   *     dijelovi se jedan za drugim sklope (odozdo prema gore), pa iz glave krene dim
   *   - promjena okusa: kratak "trzaj" (razmakne se i sklopi) uz oblak dima iz glave
   * Vraća { pulse(), amount() }; heroCycle koristi amount() da sastojci kruže šire.
   */
  function heroExplode(hero) {
    var stage = hero && hero.querySelector('[data-hookah]');
    var svg = stage && stage.querySelector('svg');
    if (!svg || FX.reducedMotion()) return null;
    // pomak dijela kad je nargila potpuno rastavljena (jedinice SVG-a: 360 x 580); at = kad se sklopi
    var PARTS = [
      { sel: '.hk-vase', dx: 0, dy: 34, rot: 0, at: 1.9, label: 'Vase' },
      { sel: '.hk-hose', dx: 40, dy: 18, rot: 6, at: 2.05, label: 'Hose', top: true },
      { sel: '.hk-mouth', dx: 52, dy: 26, rot: 9, at: 2.05 },
      { sel: '.hk-stem', dx: 0, dy: -12, rot: 0, at: 2.2, label: 'Stem' },
      { sel: '.hk-tray', dx: 0, dy: -36, rot: 4, at: 2.35, label: 'Tray' },
      { sel: '.hk-bowl', dx: 0, dy: -62, rot: -8, at: 2.5, label: 'Bowl' }
    ];
    var DUR = 0.9, HOLD = 0.35;
    PARTS.forEach(function (p) {
      p.el = svg.querySelector(p.sel);
      if (!p.el) return;
      // natpis stoji uz lijevu ivicu dijela, na pola visine (crijevo: iznad luka)
      var b = p.el.getBBox();
      // usnik ima svoj transform (mjesto na kraju crijeva); CSS transform bi ga pregazio, pa ide ispred
      var own = p.el.getAttribute('transform');
      p.base = own ? ' ' + own.replace(/translate\(([-\d.]+)[ ,]+([-\d.]+)\)/, 'translate($1px,$2px)').replace(/rotate\(([-\d.]+)\)/, 'rotate($1deg)') : '';
      p.ax = p.top ? b.x + b.width * 0.4 : b.x;
      p.ay = p.top ? b.y + 4 : b.y + b.height * 0.5;
      p.el.style.transformBox = 'view-box';
      p.el.style.transformOrigin = own ? '0 0' : (b.x + b.width / 2).toFixed(1) + 'px ' + (b.y + b.height / 2).toFixed(1) + 'px';
    });
    var water = stage.querySelector('.hk-waterbox');
    var labels = document.createElement('div');
    labels.className = 'hk-labels';
    labels.setAttribute('aria-hidden', 'true');
    PARTS.forEach(function (p) {
      if (!p.label || !p.el) return;
      var el = document.createElement('span');
      el.className = 'hk-label' + (p.top ? ' hk-label--t' : '');
      el.innerHTML = '<b>' + V.esc(t('hookah.p' + p.label)) + '</b><small>' + V.esc(t('hookah.p' + p.label + 'Sub')) + '</small>';
      labels.appendChild(el);
      p.lab = el;
    });
    stage.appendChild(labels);

    // širina se čita samo kad se promijeni (čitanje u svakom frejmu bi tjeralo preglednik da preračuna raspored)
    var scale = svg.getBoundingClientRect().width / 360;
    var ro = 'ResizeObserver' in window ? new ResizeObserver(function () { scale = svg.getBoundingClientRect().width / 360; }) : null;
    if (ro) ro.observe(svg);
    var t0 = 0, pulseAt = -1e4, raf = 0, visible = true, seen = false, puffed = false;
    var clamp = function (k) { return Math.max(0, Math.min(1, k)); };
    var easeBack = function (k) { var c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };

    function bowlPuff(count, alpha) {
      if (!Field.ready) return;
      var b = svg.getBoundingClientRect();
      var P = MSP.HOOKAH_POINTS;
      Field.puff(b.left + b.width * P.bowl[0] / P.width, b.top + b.height * P.bowl[1] / P.height, { count: count, alpha: alpha, r1: [40, 120], life: [1.6, 2.8], speed: [30, 90], spread: 0.9, force: true });
    }

    function frame(now) {
      raf = 0;
      // vrijeme teče tek kad se nargila vidi (na mobitelu je ispod teksta)
      if (!t0 && seen) t0 = now;
      var t = t0 ? (now - t0) / 1000 : 0;
      var pulse = Math.sin(clamp((now - pulseAt) / 1100) * Math.PI) * 0.38;
      var spread = 0;
      PARTS.forEach(function (p) {
        if (!p.el) return;
        var e = Math.max(1 - easeBack(clamp((t - p.at) / DUR)), pulse);
        spread = Math.max(spread, e);
        p.el.style.transform = 'translate(' + (p.dx * e).toFixed(1) + 'px,' + (p.dy * e).toFixed(1) + 'px)' + p.base + ' rotate(' + (p.rot * e).toFixed(2) + 'deg)';
        if (p.sel === '.hk-vase' && water) water.style.transform = 'translate(0,' + (p.dy * e * scale).toFixed(1) + 'px)';
        if (p.lab) {
          // natpis se pojavi dok su dijelovi razmaknuti i nestane malo prije nego što se dio sklopi
          var show = Math.min(clamp((t - 0.35) / 0.45), clamp((p.at + HOLD - t) / 0.35));
          p.lab.style.opacity = show.toFixed(2);
          p.lab.style.transform = 'translate(' + ((p.ax + p.dx * e) * scale).toFixed(1) + 'px,' + ((p.ay + p.dy * e) * scale).toFixed(1) + 'px)';
        }
      });
      // kad se glava sklopi, iz nje krene dim
      if (!puffed && t > 2.95) { puffed = true; bowlPuff(16, 0.32); }
      api.e = spread;
      if (visible && seen && (t < 3.6 || now - pulseAt < 1200)) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf && visible) raf = requestAnimationFrame(frame); }
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (en[0].intersectionRatio >= 0.45) seen = true;
      kick();
    }, { threshold: [0, 0.45] }) : null;
    if (!io) seen = true;
    if (io) io.observe(stage);
    kick();

    var api = {
      e: 1,
      amount: function () { return api.e; },
      pulse: function () {
        pulseAt = performance.now();
        kick();
        window.setTimeout(function () { bowlPuff(10, 0.26); }, 650);
      }
    };
    cleanup(function () {
      if (raf) cancelAnimationFrame(raf);
      if (io) io.disconnect();
      if (ro) ro.disconnect();
      labels.remove();
    });
    return api;
  }

  /**
   * Početna: okusi se smjenjuju u nargili. Sastojci okusa izađu iz posude i kruže oko nargile
   * (ispred i iza nje), voda i pozadina dobiju boje okusa, a natpis "U nargili sada" vodi na okus.
   * Kod sljedećeg okusa se sastojci uvuku nazad u posudu. Bez animacija: miran prikaz prvog okusa.
   */
  var HERO_STEP_MS = 7000;
  function heroCycle(hero) {
    var stage = hero && hero.querySelector('[data-hookah]');
    var wrap = hero && hero.querySelector('.hookah-wrap');
    var chip = document.getElementById('hero-now');
    var list = V.heroCycle();
    if (!stage || !wrap || !chip || !list.length) return;
    var still = FX.reducedMotion();
    var layer = document.createElement('div');
    layer.className = 'orbit';
    layer.setAttribute('aria-hidden', 'true');
    stage.appendChild(layer);

    var BOWL = { x: 36, y: 6 };          // posuda (u % širine i visine nargile)
    var C = { x: 36, y: 44 };            // središte kruga
    var RX = 48, RY = 8, TILT = -0.18;   // poluprečnici (% širine / % visine) i nagib putanje
    var items = [];
    var idx = 0;
    var t0 = performance.now();
    var raf = 0, timer = 0, visible = true, lw = 0, lh = 0;
    // veličina sloja se čita samo kad se promijeni; u kadru se pomjera samo transform (bez left/top i filtera)
    function measure() { lw = layer.clientWidth; lh = layer.clientHeight; }
    measure();
    var ro = 'ResizeObserver' in window ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(layer);

    function setFlavor(f) {
      var th = V.themeFor(f);
      var pal = f.palette || {};
      hero.style.setProperty('--aura-a', pal.primary || th.primary);
      hero.style.setProperty('--aura-b', pal.secondary || th.secondary);
      wrap.style.setProperty('--hk-water', th.hk.water);
      chip.href = V.flavorUrl(f);
      chip.style.setProperty('--now', pal.primary || th.primary);
      chip.querySelector('.hero-now__name').textContent = f.brand + ' ' + f.name;
    }

    function spawn(f, now) {
      var ings = V.byIntensity(f).slice(0, 4);
      ings.forEach(function (ing, i) {
        var el = document.createElement('span');
        el.className = 'orbit__item';
        el.innerHTML = MSP.illustrate(ing.illustration, { color: ing.color });
        layer.appendChild(el);
        items.push({ el: el, phase: (i / ings.length) * Math.PI * 2 + idx * 0.7, born: now + i * 180, dying: 0, size: 0.8 + (ing.intensity || 5) / 30 });
      });
    }

    function frame(now) {
      raf = 0;
      var spin = (now - t0) / 1000 * 0.42;
      var spread = 1 + (hero._explode ? hero._explode.amount() : 0) * 0.55;
      items = items.filter(function (it) {
        var k = it.dying ? 1 - Math.min(1, (now - it.dying) / 900) : Math.min(1, Math.max(0, (now - it.born) / 1300));
        if (it.dying && k <= 0) { it.el.remove(); return false; }
        var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;   // ease-in-out
        var a = it.phase + spin;
        var ox = Math.cos(a) * RX * spread, oy = Math.sin(a) * RY * spread;
        var px = C.x + ox;
        var py = C.y + oy + ox * Math.sin(TILT) * 0.35;   // blago nagnuta putanja
        var x = BOWL.x + (px - BOWL.x) * e, y = BOWL.y + (py - BOWL.y) * e;
        var front = Math.sin(a) > 0;
        var depth = 0.78 + 0.22 * Math.sin(a);
        it.el.style.transform = 'translate3d(' + (x * lw / 100).toFixed(1) + 'px,' + (y * lh / 100).toFixed(1) + 'px,0) translate(-50%, -50%) scale(' + (e * depth * it.size).toFixed(3) + ') rotate(' + Math.round(a * 20) + 'deg)';
        if (it.front !== front) { it.front = front; it.el.style.zIndex = front ? 3 : 0; it.el.classList.toggle('is-back', !front); }
        it.el.style.opacity = (e * (front ? 1 : 0.75)).toFixed(2);
        return true;
      });
      if (!still && visible) raf = requestAnimationFrame(frame);
    }

    function next() {
      // dok početna nije na ekranu, okus se ne mijenja (nema prelijevanja boja koje niko ne vidi)
      if (!visible) { timer = window.setTimeout(next, 1000); return; }
      var now = performance.now();
      items.forEach(function (it) { if (!it.dying) it.dying = now; });
      if (hero._explode) hero._explode.pulse();
      idx = (idx + 1) % list.length;
      window.setTimeout(function () { setFlavor(list[idx]); spawn(list[idx], performance.now()); }, 650);
      timer = window.setTimeout(next, HERO_STEP_MS);
    }

    setFlavor(list[0]);
    spawn(list[0], performance.now() - (still ? 5000 : 0));
    if (still) { frame(performance.now() + 5000); return; }
    raf = requestAnimationFrame(frame);
    timer = window.setTimeout(next, HERO_STEP_MS);
    // kad početna nije na ekranu ili je tab skriven, ništa se ne vrti
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting && !document.hidden;
      hero.classList.toggle('is-off', !en[0].isIntersecting);
      if (visible && !raf) raf = requestAnimationFrame(frame);
    }) : null;
    if (io) io.observe(hero);
    function onVis() { visible = !document.hidden; if (visible && !raf) raf = requestAnimationFrame(frame); }
    document.addEventListener('visibilitychange', onVis);
    cleanup(function () {
      if (raf) cancelAnimationFrame(raf);
      clearTimeout(timer);
      if (io) io.disconnect();
      if (ro) ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      layer.remove();
    });
  }

  /* Traka adventskog kalendara na početnoj: samo u decembru (po vremenu u Sarajevu). */
  function adventPromo() {
    var el = document.getElementById('advpromo');
    if (!el) return;
    var p = {};
    try {
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Sarajevo', month: 'numeric', day: 'numeric' })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    } catch (e) { var d0 = new Date(); p = { month: d0.getMonth() + 1, day: d0.getDate() }; }
    if (p.month !== 12) return;
    var live = p.day <= 24, n = live ? p.day : 24;
    var at = function (k) { return el.getAttribute('data-t-' + k) || ''; };
    el.querySelector('.advpromo__title').textContent = live ? at('today').replace('{d}', n) : at('done');
    el.querySelector('.advpromo__d--b b').textContent = n;
    el.querySelector('.advpromo__cta span').textContent = live ? at('go') : at('browse');
    var a = el.querySelector('.advpromo__card');
    if (live) a.setAttribute('href', a.getAttribute('href').split('#')[0] + '#day-' + n);
    el.hidden = false;
  }

  function mountHome() {
    adventPromo();
    var th = V.themeFor(null);
    var hero = els.main.querySelector('.hero');
    bindCatalog();
    cleanup(scrollCue(document.getElementById('smoke-cue'), hero));
    mountFotd();
    fitHeroStage();
    startHookah(hero, th, { introDelay: 1.7, bowlSmoke: { rate: 8, alpha: 0.26 } });
    cleanup(hx2Puff(hero));
    cleanup(whenAgeOk(function () { hero._explode = heroExplode(hero); }));
    cleanup(mountHookah3d(hero));
    cleanup(FX.parallax(hero));
    var grid = document.getElementById('flavor-grid');
    cleanup(FX.tilt(grid));
    cleanup(FX.cardWisps(grid));
    var xgrid = els.main.querySelector('.explore__grid');
    if (xgrid) cleanup(FX.hoverWisps(xgrid, '.xcard', '.xcard__art', th.smoke));
    cleanup(FX.reveal(els.main, th.smoke));
    cleanup(pauseOffscreen(els.main));
  }

  /**
   * Početna: tri pramena dima i kvačica dole desno pokazuju da ima još ispod. Vide se samo na vrhu
   * stranice; čim se skroluje nestanu. Klik spusti stranicu do prve sekcije ispod heroja.
   */
  function scrollCue(btn, hero) {
    if (!btn || !hero) return function () {};
    // heroj se pomjera (parallax, transform), pa bi position: fixed unutar njega klizio; zato ide u body
    document.body.appendChild(btn);
    function onScroll() { btn.classList.toggle('is-gone', window.scrollY > 40); }
    function onClick() {
      var next = hero.nextElementSibling;
      while (next && !next.offsetHeight) next = next.nextElementSibling;
      var y = next ? next.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 68) : window.innerHeight * 0.85;
      window.scrollTo({ top: y, behavior: smooth() });
    }
    // pojavi se kad se uvod smiri, da ne smeta prvom utisku
    var tm = setTimeout(function () { btn.classList.add('is-on'); }, 2200);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    btn.addEventListener('click', onClick);
    return function () { clearTimeout(tm); window.removeEventListener('scroll', onScroll); btn.removeEventListener('click', onClick); btn.remove(); };
  }

  /**
   * Sekcije početne koje nisu na ekranu dobiju klasu is-off i njihove CSS animacije stanu
   * (traka brendova, žar, dim, okus dana...). Čim se sekcija vrati na ekran, animacije nastave.
   */
  function pauseOffscreen(main) {
    if (!('IntersectionObserver' in window)) return function () {};
    var secs = [].slice.call(main.children).filter(function (el) { return el.tagName === 'SECTION' || el.tagName === 'DIV'; });
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { x.target.classList.toggle('is-off', !x.isIntersecting); });
    }, { rootMargin: '200px 0px' });
    secs.forEach(function (el) { io.observe(el); });
    return function () { io.disconnect(); secs.forEach(function (el) { el.classList.remove('is-off'); }); };
  }

  /* ------------------------------------------------------------------ */
  /* Okus dana (početna)                                                 */
  /* ------------------------------------------------------------------ */

  /**
   * HTML ima podrazumijevani okus (iz dana builda); ovdje se izračuna okus za
   * LOKALNI datum posjetioca i, ako je drugi, zamijeni. Kartica ima fiksnu visinu
   * u CSS-u, pa zamjena ne pomjera ostatak stranice.
   */
  function mountFotd() {
    var card = document.getElementById('fotd-card');
    if (!card) return;
    var emitter = 0;
    var timer = 0;

    function smokeFor(f) { return V.themeFor(f).smoke; }

    function startSmoke(f) {
      if (emitter) Field.removeEmitter(emitter);
      emitter = 0;
      var anchor = card.querySelector('.fotd__bowl');
      if (!Field.ready || FX.reducedMotion() || !anchor) return;
      emitter = Field.addEmitter({
        anchor: anchor, point: [0.5, 0.1], rate: 6, colors: smokeFor(f),
        r1: [70, 160], life: [2.6, 4.2], speed: [30, 60], alpha: 0.22, turb: 50, buoy: 18
      });
    }

    function show(f, animate) {
      if (card.getAttribute('data-id') !== f.id) {
        card.setAttribute('data-id', f.id);
        card.setAttribute('style', V.fotdStyle(f));
        card.innerHTML = V.fotdCard(f);
        if (animate) {
          card.classList.remove('is-swapping');
          void card.offsetWidth;
          card.classList.add('is-swapping');
        }
      }
      startSmoke(f);
      tick();
    }

    function tick() {
      var el = document.getElementById('fotd-timer');
      var now = new Date();
      var next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      var mins = Math.max(0, Math.ceil((next - now) / 60000));
      var h = Math.floor(mins / 60);
      var m = mins % 60;
      if (el) el.textContent = h > 0 ? t('fotd.next', { h: h, m: m }) : t('fotd.nextMin', { m: Math.max(1, m) });
      // novi dan: novi okus (samo dok je izabran "danas")
      if (offset) return;
      var f = V.fotdPick(now);
      if (f && f.id !== card.getAttribute('data-id')) show(f, true);
    }

    // tačkice: danas, jučer, prekjučer (i prevlačenje prstom po kartici)
    var offset = 0;
    var dots = [].slice.call(document.querySelectorAll('[data-fotd-day]'));
    function setDay(k) {
      k = Math.max(0, Math.min(dots.length - 1, k));
      offset = k;
      dots.forEach(function (d, i) { d.classList.toggle('is-on', i === k); d.setAttribute('aria-pressed', String(i === k)); });
      var d0 = new Date(); d0.setDate(d0.getDate() - k);
      var f = V.fotdPick(d0);
      if (f) show(f, true);
      var tm = document.getElementById('fotd-timer');
      if (tm && k) tm.textContent = t('home.fotdDays.' + k);
    }
    dots.forEach(function (d, i) { d.addEventListener('click', function () { setDay(i); }); });
    var sx = null;
    card.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    card.addEventListener('touchend', function (e) {
      if (sx == null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50 && dots.length) setDay(offset + (dx < 0 ? 1 : -1));
    }, { passive: true });

    var today = V.fotdPick(new Date());
    if (today) show(today, false);
    timer = window.setInterval(tick, 30000);
    cleanup(function () {
      clearInterval(timer);
      if (emitter) Field.removeEmitter(emitter);
    });
  }

  /**
   * Mobitel: prvi ekran početne je tačno visok kao ekran, a nargila se smanji da stane u panel
   * (CSS daje visine, ovdje se samo izračuna razmjer).
   */
  /**
   * Početna: prava 3D nargila (js/hookah3d.js, Three.js) umjesto crteža. Učitava se tek kad je stranica
   * gotova i ništa ne čeka; ako nema WebGL-a, štednje podataka ili učitavanje ne uspije, ostaje SVG nargila.
   */
  function mountHookah3d(hero) {
    var wrap = hero && hero.querySelector('.hookah-wrap');
    var src = document.body.getAttribute('data-hk3d');
    if (!wrap || !src) return function () {};
    // odluku (WebGL, ušteda podataka, slab telefon) donosi skripta u <head> početne: klasa hk3d
    if (!document.documentElement.classList.contains('hk3d')) return function () {};
    var stop = null, dead = false;
    var hk = wrap.querySelector('[data-hookah]');
    var water = getComputedStyle(wrap).getPropertyValue('--hk-water').trim() || '#e8b04a';
    var go = function () {
      if (dead) return;
      import(src).then(function (m) {
        if (dead) return;
        stop = m.mount(wrap, { water: water, reduced: FX.reducedMotion(), url: document.body.getAttribute('data-hk3d-model'), labels: { on: t('hookah.view360'), off: t('hookah.view360Off') } });
      }).catch(fail);
    };
    // 3D nije uspio: vrati crtanu nargilu
    function fail() { document.documentElement.classList.remove('hk3d'); }
    go();
    return function () { dead = true; if (stop) stop(); };
  }

  /** Početna: kad pustiš dim, znak iza nargile se kratko podigne i zasvijetli. */
  function hx2Puff(hero) {
    var hk = hero && hero.querySelector('[data-hookah]');
    var scene = hero && hero.querySelector('.hx2-scene');
    if (!hk || !scene || !('MutationObserver' in window)) return function () {};
    var was = false, tm = 0;
    var mo = new MutationObserver(function () {
      var on = hk.classList.contains('is-pulling');
      if (was && !on) {
        scene.classList.remove('is-puff'); void scene.offsetWidth; scene.classList.add('is-puff');
        clearTimeout(tm); tm = setTimeout(function () { scene.classList.remove('is-puff'); }, 1400);
      }
      was = on;
    });
    mo.observe(hk, { attributes: true, attributeFilter: ['class'] });
    return function () { mo.disconnect(); clearTimeout(tm); };
  }

  function fitHeroStage() {
    var hero = document.querySelector('.hero--home');
    var stage = hero && hero.querySelector('.hero__stage');
    var wrap = stage && stage.querySelector('.hookah-wrap');
    if (!wrap) return;
    var mq = window.matchMedia('(max-width: 759px)');
    function fit() {
      wrap.style.transform = '';
      if (!mq.matches) return;
      var avail = stage.clientHeight - 44, need = wrap.offsetHeight;
      var k = Math.min(1, avail / need, stage.clientWidth / wrap.offsetWidth);
      if (k < 1) wrap.style.transform = 'scale(' + k.toFixed(3) + ')';
    }
    fit();
    var raf = 0;
    function onResize() { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); }
    window.addEventListener('resize', onResize);
    cleanup(function () { window.removeEventListener('resize', onResize); wrap.style.transform = ''; });
  }

  /* ------------------------------------------------------------------ */
  /* Padajući meni (desktop)                                             */
  /* ------------------------------------------------------------------ */

  function bindNavGroups() {
    var groups = els.header.querySelectorAll('.nav-group');
    function setOpen(g, open) {
      g.classList.toggle('is-open', open);
      g.querySelector('.nav-group__btn').setAttribute('aria-expanded', String(open));
    }
    Array.prototype.forEach.call(groups, function (g) {
      var btn = g.querySelector('.nav-group__btn');
      btn.addEventListener('click', function () {
        var open = !g.classList.contains('is-open');
        Array.prototype.forEach.call(groups, function (x) { if (x !== g) setOpen(x, false); });
        g.classList.remove('is-closed');
        setOpen(g, open);
        if (!open) g.classList.add('is-closed');
      });
      g.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        setOpen(g, false);
        g.classList.add('is-closed');
        btn.focus();
      });
      g.addEventListener('mouseleave', function () { g.classList.remove('is-closed'); });
      g.addEventListener('focusout', function (e) {
        if (!g.contains(e.relatedTarget)) { setOpen(g, false); g.classList.remove('is-closed'); }
      });
    });
    document.addEventListener('click', function (e) {
      Array.prototype.forEach.call(groups, function (g) {
        if (!g.contains(e.target) && g.classList.contains('is-open')) setOpen(g, false);
      });
    });
  }

  function mountNotFound() {
    var th = V.themeFor(null);
    bindCatalog();
    startHookah(els.main.querySelector('.nf'), th, { introDelay: 1.5 });
    var grid = document.getElementById('flavor-grid');
    cleanup(FX.tilt(grid));
    cleanup(FX.cardWisps(grid));
    cleanup(FX.reveal(els.main, th.smoke));
    cleanup(pauseOffscreen(els.main));
  }

  /* ------------------------------------------------------------------ */
  /* Stranica okusa                                                      */
  /* ------------------------------------------------------------------ */

  function mountFlavor() {
    var f = V.flavorById(pageId);
    if (!f) return;
    var th = V.themeFor(f);
    var article = els.main.querySelector('.flavor');
    var hero = els.main.querySelector('.fhero');
    startHookah(hero, th, {
      introDelay: 2.5,
      dropAt: 2450,
      // na užem ekranu je nargila ispod teksta: animacija kreće kad se nargila pojavi
      whenVisible: window.matchMedia('(max-width: 1099px)').matches,
      bowlSmoke: f.mood === 'ice' || f.mood === 'supernova' ? { rate: 9, alpha: 0.3 } : f.mood === 'frost' || f.mood === 'mist' ? { rate: 7, alpha: 0.26 } : null
    });
    if (f.mood === 'supernova') supernovaSmoke(hero, th);
    cleanup(FX.parallax(hero));
    cleanup(FX.fitText(document.getElementById('flavor-name')));
    cleanup(FX.reveal(els.main, th.smoke));
    cleanup(FX.hoseGuide(article));
    var sim = document.getElementById('similar-grid');
    if (sim) {
      cleanup(FX.tilt(sim));
      cleanup(FX.cardWisps(sim));
    }
  }

  /**
   * Supernova: kad CSS eksplozija dostigne vrhunac, iz središta zvijezde krene ledeni dim
   * (krhotine se "pretvore" u dim). Bez animacija (prefers-reduced-motion) ostaje samo mirna slika.
   */
  function supernovaSmoke(hero, th) {
    var core = hero && hero.querySelector('.sn__core');
    if (!core || !Field.ready || FX.reducedMotion()) return;
    var timers = [];
    function burst(count, speed, alpha) {
      var r = core.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      Field.puff(r.left + r.width / 2, r.top + r.height / 2, {
        count: count, angle: 0, spread: Math.PI, speed: speed, r0: 14, r1: [70, 170],
        life: [2.6, 4.4], alpha: alpha, colors: th.smoke, turb: 70, buoy: 14, drag: 0.4, force: true
      });
    }
    timers.push(window.setTimeout(function () { burst(30, [120, 260], 0.34); }, 1000));
    timers.push(window.setTimeout(function () { burst(18, [60, 140], 0.26); }, 1500));
    cleanup(function () { timers.forEach(clearTimeout); });
  }

  /* ------------------------------------------------------------------ */
  /* O nama                                                              */
  /* ------------------------------------------------------------------ */

  function mountAbout() {
    var th = V.themeFor(null);
    startHookah(els.main.querySelector('.about-hero'), th, { introDelay: 1.4, bowlSmoke: { rate: 5, alpha: 0.2 } });
    heroSmoke();
    cleanup(FX.reveal(els.main, th.smoke));
    cleanup(pauseOffscreen(els.main));
  }

  /* ------------------------------------------------------------------ */
  /* Email (nije u HTML-u kao tekst; slaže se ovdje)                     */
  /* ------------------------------------------------------------------ */

  function reverse(s) { return s.split('').reverse().join(''); }

  function bindMail() {
    document.querySelectorAll('a[data-m]').forEach(function (a) {
      var parts = (a.getAttribute('data-m') || '').split('|');
      if (parts.length !== 2 || !parts[0]) return;
      var email = reverse(parts[0]) + '@' + reverse(parts[1]);
      a.setAttribute('href', 'mailto:' + email);
      a.setAttribute('title', email);
      if (a.classList.contains('sig__name')) a.setAttribute('aria-label', t('about.contactCta') + ': ' + email);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Mobilni meni                                                        */
  /* ------------------------------------------------------------------ */

  var menuOpen = false;

  /** Živi dijelovi menija: boje okusa, pretraga koja "kuca", polica i "Iznenadi me". */
  var MenuFx = (function () {
    var timers = [];
    var overlay = null;
    var busy = false;
    function later(fn, ms) { timers.push(window.setTimeout(fn, ms)); }
    function stop() { timers.forEach(window.clearTimeout); timers = []; }
    function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
    function colors(f) { var p = f.palette || {}; return [p.primary || '#ff8a3d', p.secondary || p.primary || '#e8457a']; }

    function paint(sel, every) {
      var el = overlay.querySelector(sel);
      if (!el) return;
      var step = function () {
        var a = colors(pick(V.flavors())), b = colors(pick(V.flavors()));
        el.style.setProperty('--a', a[0]);
        el.style.setProperty('--b', b[0] === a[0] ? b[1] : b[0]);
        if (every) later(step, every);
      };
      step();
    }

    function shelf() {
      var box = overlay.querySelector('.mshelf');
      if (!box) return;
      var ids = MSP.Shelf ? MSP.Shelf.list() : [];
      var list = ids.map(V.flavorById).filter(Boolean);
      var count = box.querySelector('.mshelf__count');
      count.hidden = !list.length;
      count.textContent = list.length;
      box.querySelector('.mshelf__sub').textContent = t(list.length ? 'nav.shelfSub' : 'nav.shelfSubEmpty');
      box.classList.toggle('is-empty', !list.length);
      var dots = box.querySelectorAll('.mshelf__dots i');
      for (var i = 0; i < dots.length; i++) {
        var f = list[list.length - 1 - i];
        dots[i].style.background = f ? colors(f)[0] : '';
      }
    }

    function words() {
      var fl = V.flavors().slice().sort(function () { return Math.random() - 0.5; });
      var out = [];
      fl.slice(0, 5).forEach(function (f) { out.push(f.name); });
      fl.slice(5, 8).forEach(function (f) { if (f.ingredients[0]) out.push(MSP.lower(MSP.L(f.ingredients[0].name))); });
      out.push(pick(V.brands()).name);
      return out.sort(function () { return Math.random() - 0.5; });
    }

    function typer() {
      var box = overlay.querySelector('.msearch');
      if (!box) return;
      var typed = box.querySelector('.msearch__typed');
      var list = words();
      var w = 0;
      box.classList.remove('is-typing');
      typed.textContent = '';
      var type = function (word, n) {
        typed.textContent = word.slice(0, n);
        if (n < word.length) later(function () { type(word, n + 1); }, 60 + Math.random() * 60);
        else later(function () { erase(word, word.length); }, 1400);
      };
      var erase = function (word, n) {
        typed.textContent = word.slice(0, n);
        if (n > 0) later(function () { erase(word, n - 1); }, 32);
        else later(next, 280);
      };
      var next = function () {
        box.classList.add('is-typing');
        type(list[w++ % list.length], 1);
      };
      later(next, 2200);
    }

    function start(el) {
      overlay = el;
      busy = false;
      stop();
      shelf();
      paint('.mfx--lava', FX.reducedMotion() ? 0 : 2600);
      paint('.mfx--mix', FX.reducedMotion() ? 0 : 3400);
      var sub = overlay.querySelector('.msurprise__sub');
      if (sub) sub.textContent = t('nav.surpriseSub');
      if (!FX.reducedMotion()) typer();
    }

    function surprise(btn) {
      if (busy) return;
      var list = V.flavors().filter(function (f) { return f.id !== pageId; });
      if (!list.length) return;
      busy = true;
      var f = pick(list);
      var go = function () { window.location.href = V.flavorUrl(f); };
      if (FX.reducedMotion()) { go(); return; }
      var sub = btn.querySelector('.msurprise__sub');
      btn.classList.add('is-rolling');
      var delay = 45, spent = 0;
      var roll = function () {
        var g = spent < 1100 ? pick(list) : f;
        sub.textContent = g.brand + ' ' + g.name;
        if (g === f && spent >= 1100) { btn.classList.add('is-picked'); later(go, 420); return; }
        spent += delay;
        delay = Math.min(delay * 1.13, 190);
        later(roll, delay);
      };
      roll();
    }

    return { start: start, stop: stop, surprise: surprise };
  })();

  function openMenu() {
    var overlay = document.getElementById('menu-overlay');
    var btn = els.header.querySelector('.menu-btn');
    if (!overlay || menuOpen) return;
    menuOpen = true;
    overlay.hidden = false;
    MenuFx.start(overlay);
    requestAnimationFrame(function () { overlay.classList.add('is-open'); });
    btn.setAttribute('aria-expanded', 'true');
    els.main.inert = true;
    els.footer.inert = true;
    els.header.inert = true;
    document.body.classList.add('is-locked');
    if (Field.ready) {
      for (var i = 0; i < 7; i++) {
        Field.puff(Math.random() * window.innerWidth, window.innerHeight * (0.35 + Math.random() * 0.7), {
          count: 4, alpha: 0.22, r1: [120, 240], life: [1.8, 3], speed: [20, 70], force: true
        });
      }
    }
    var first = overlay.querySelector('.menu-link[aria-current]') || overlay.querySelector('.menu-link');
    window.setTimeout(function () { if (menuOpen && first) first.focus(); }, 60);
  }

  function closeMenu(returnFocus) {
    if (!menuOpen) return;
    menuOpen = false;
    var overlay = document.getElementById('menu-overlay');
    var btn = els.header.querySelector('.menu-btn');
    els.main.inert = false;
    els.footer.inert = false;
    els.header.inert = false;
    if (isAgeOk()) document.body.classList.remove('is-locked');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    MenuFx.stop();
    if (overlay) {
      overlay.classList.remove('is-open');
      window.setTimeout(function () { if (!menuOpen) overlay.hidden = true; }, FX.reducedMotion() ? 0 : 320);
    }
    if (returnFocus && btn) btn.focus();
  }

  function onMenuKey(e) {
    if (!menuOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); return; }
    if (e.key !== 'Tab') return;
    var overlay = document.getElementById('menu-overlay');
    var items = overlay.querySelectorAll('a[href], button');
    if (!items.length) return;
    var first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ------------------------------------------------------------------ */
  /* Jezik                                                               */
  /* ------------------------------------------------------------------ */

  /** Adresa iste stranice na drugom jeziku, sa istim stanjem (korak vodiča, miks). */
  function langHref(a) {
    var href = a.getAttribute('href');
    var lang = a.getAttribute('data-lang');
    var p = ctx.params();
    if (page === 'guide') {
      var n = p.get('korak') || p.get('step') || p.get('schritt');
      if (n) href += '?' + V.stepParam(lang) + '=' + encodeURIComponent(n);
    } else if (page === 'mixer' && p.get('a')) {
      href += location.search;
    }
    return href;
  }

  function onLangClick(e) {
    var a = e.target.closest('.lang__opt');
    if (!a) return false;
    var lang = a.getAttribute('data-lang');
    storageSet('localStorage', LANG_KEY, lang);
    if (lang === MSP.lang) { e.preventDefault(); return true; }
    a.setAttribute('href', langHref(a));
    return false; // nastavlja kao običan link (sa prelazom)
  }

  /* ------------------------------------------------------------------ */
  /* Prelazi između stranica (oblak dima)                                */
  /* ------------------------------------------------------------------ */

  function isInternalNav(a, e) {
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
    if (a.target && a.target !== '_self') return false;
    if (a.hasAttribute('download')) return false;
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(href)) return false;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return false; }
    if (url.origin !== location.origin) return false;
    // ista stranica, samo drugo sidro: normalno skrolanje
    if (url.pathname === location.pathname && url.search === location.search && url.hash) return false;
    return url;
  }

  function veilColorFor(a, url) {
    var c = a.getAttribute('data-veil');
    if (c) return c;
    var m = url.pathname.match(/^\/(bs|en)\/(okus|flavor)\/([^/]+)\/?$/);
    if (m) {
      var f = V.flavorById(decodeURIComponent(m[3]));
      if (f) return V.themeFor(f).veil;
    }
    return V.themeFor(null).veil;
  }

  function onDocClick(e) {
    // izbornik jezika: klik van njega ga zatvori
    Array.prototype.forEach.call(document.querySelectorAll('details.langdd[open]'), function (d) { if (!d.contains(e.target)) d.open = false; });
    if (onLangClick(e)) return;
    var a = e.target.closest('a[href]');
    var url = isInternalNav(a, e);
    if (!url) return;
    if (FX.reducedMotion()) return;
    e.preventDefault();
    var color = veilColorFor(a, url);
    storageSet('sessionStorage', VEIL_KEY, color);
    closeMenu(false);
    FX.veilCover(color, function () { location.href = url.href; });
  }

  /* ------------------------------------------------------------------ */
  /* Stari linkovi sa # (prije buildanja): #/okus/x, #/mikser/a+b/60 ...  */
  /* ------------------------------------------------------------------ */

  function legacyHashTarget(hash, lang) {
    var m;
    if (!hash || hash.indexOf('#/') !== 0) return null;
    var h = hash.slice(2);
    try { h = decodeURIComponent(h); } catch (e) { /* ignore */ }
    if (h === '') return V.urlFor(lang, 'home');
    if ((m = h.match(/^okus\/([^/?#]+)/))) return V.flavorById(m[1]) ? V.urlFor(lang, 'flavor', m[1]) : V.urlFor(lang, 'notfound');
    if ((m = h.match(/^mikser(?:\/([^/]+)\+([^/]+)(?:\/(\d+))?)?/))) {
      return V.urlFor(lang, 'mixer') + (m[1] ? '?a=' + encodeURIComponent(m[1]) + '&b=' + encodeURIComponent(m[2]) + (m[3] ? '&r=' + m[3] : '') : '');
    }
    if (/^kviz/.test(h)) return V.urlFor(lang, 'quiz');
    if ((m = h.match(/^vodic(?:\/(\d+))?/))) return m[1] ? V.guideStepUrl(+m[1], lang) : V.urlFor(lang, 'guide');
    if ((m = h.match(/^rjecnik(?:\/([^/]+))?/))) return m[1] ? V.termUrl(m[1], lang) : V.urlFor(lang, 'glossary');
    if (/^oprema/.test(h)) return V.urlFor(lang, 'gear');
    return V.urlFor(lang, 'home');
  }
  MSP.legacyHashTarget = legacyHashTarget;

  /* ------------------------------------------------------------------ */
  /* Globalno                                                            */
  /* ------------------------------------------------------------------ */

  var headerRaf = 0;
  function updateHeaderState() {
    headerRaf = 0;
    els.header.classList.toggle('is-scrolled', (window.scrollY || 0) > 24);
  }

  function bindGlobal() {
    // dok se lista, ukrasne CSS animacije stoje (cijela snaga ide na listanje), a nastave 200 ms nakon zadnjeg pomaka
    var scrollTimer = 0, scrolling = false, html = document.documentElement;
    function scrollEnd() { scrolling = false; html.classList.remove('is-scrolling'); }
    window.addEventListener('scroll', function () {
      if (!headerRaf) headerRaf = requestAnimationFrame(updateHeaderState);
      if (!scrolling) { scrolling = true; html.classList.add('is-scrolling'); }
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(scrollEnd, 200);
    }, { passive: true });
    headerRaf = requestAnimationFrame(updateHeaderState);

    els.skip.addEventListener('click', function (e) {
      e.preventDefault();
      els.main.focus();
    });

    var menuRoot = document.getElementById('menu-root');
    if (menuRoot) {
      menuRoot.addEventListener('click', function (e) {
        if (e.target.closest('.menu-close')) { closeMenu(true); return; }
        var sp = e.target.closest('.msurprise');
        if (sp) { MenuFx.surprise(sp); return; }
        if (e.target.closest('.menu-link')) closeMenu(false);
      });
    }
    bindNavGroups();
    els.header.addEventListener('click', function (e) {
      if (e.target.closest('.menu-btn')) openMenu();
    });
    document.addEventListener('keydown', onMenuKey);
    window.addEventListener('resize', function () {
      if (menuOpen && window.innerWidth >= 1024) closeMenu(false);
    });

    document.addEventListener('click', onDocClick);

    // Povratak "nazad" iz bfcache-a: skloni oblak koji je ostao preko ekrana.
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) FX.veilReset();
    });

    // Escape zatvori izbornik jezika i vrati fokus na dugme
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var d = document.querySelector('details.langdd[open]');
      if (d) { d.open = false; var s = d.querySelector('summary'); if (s) s.focus(); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      var tag = (e.target && e.target.tagName) || '';
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable)) return;
      var input = document.getElementById('search-input');
      if (!input || els.app.inert) return;
      e.preventDefault();
      input.focus();
      input.select();
    });

    bindMail();
    loadAnalytics();
    bindLazySearch();
  }

  /* ---------- Globalna pretraga: js/search.js se učita tek kad zatreba ---------- */

  var searchLoading = null;
  function loadSearch() {
    if (MSP.Search) return Promise.resolve();
    if (!searchLoading) {
      searchLoading = new Promise(function (res) {
        var src = document.body.getAttribute('data-search');
        if (!src) { res(); return; }
        var s = document.createElement('script');
        s.src = src;
        s.onload = s.onerror = function () { res(); };
        document.head.appendChild(s);
      });
    }
    return searchLoading;
  }

  function openSearchFrom(el) {
    loadSearch().then(function () { if (MSP.Search) MSP.Search.open(el); });
  }

  function bindLazySearch() {
    // prije učitavanja: klik na lupu i prečice učitaju pretragu i odmah je otvore
    document.addEventListener('click', function (e) {
      if (MSP.Search) return;
      var a = e.target.closest('[data-gsearch]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      openSearchFrom(a);
    }, true);
    document.addEventListener('keydown', function (e) {
      if (MSP.Search || !isAgeOk()) return;
      var tag = (e.target && e.target.tagName) || '';
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable);
      var ctrlK = (e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'k' || e.key === 'K');
      var slash = e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey &&
        !document.getElementById('search-input') && !document.getElementById('fl-q');
      if (!ctrlK && !slash) return;
      e.preventDefault();
      openSearchFrom(document.activeElement);
    });
    // u mirovanju se učita unaprijed, da prvo otvaranje bude trenutno
    var later = function () {
      if ('requestIdleCallback' in window) window.requestIdleCallback(loadSearch, { timeout: 5000 });
      else window.setTimeout(loadSearch, 3000);
    };
    if (document.readyState === 'complete') later();
    else window.addEventListener('load', later, { once: true });
  }

  /**
   * Cloudflare Web Analytics: build upiše token u <meta name="msp-analytics"> samo ako je
   * ANALYTICS_TOKEN postavljen. Na lokalnom serveru se skripta nikad ne učitava.
   */
  function loadAnalytics() {
    var meta = document.querySelector('meta[name="msp-analytics"]');
    if (!meta || !meta.content) return;
    if (/^(localhost|127\.0\.0\.1|\[::1\]|.*\.localhost|.*\.test)$/.test(location.hostname)) return;
    var s = document.createElement('script');
    s.defer = true;
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon', JSON.stringify({ token: meta.content }));
    document.head.appendChild(s);
  }

  /* ------------------------------------------------------------------ */
  /* Loader (samo pri prvoj posjeti u sesiji)                            */
  /* ------------------------------------------------------------------ */

  // Uvod se odvija sam u CSS-u (oko 1,7 s); ovdje ga samo uklonimo kad završi.
  var INTRO_MS = 1750;

  function hideLoader() {
    var l = els.loader;
    if (!l) return;
    if (!root.classList.contains('first-visit') || FX.reducedMotion()) { l.remove(); return; }
    window.setTimeout(function () { if (l.parentNode) l.remove(); }, Math.max(0, INTRO_MS - performance.now()));
    l.addEventListener('animationend', function (e) { if (e.target === l && l.classList.contains('is-done') && l.parentNode) l.remove(); });
  }

  /* ------------------------------------------------------------------ */
  /* Provjera godina                                                     */
  /* ------------------------------------------------------------------ */

  function focusHeading() {
    var h1 = els.main.querySelector('h1');
    if (h1) {
      try { h1.focus({ preventScroll: true }); } catch (e) { h1.focus(); }
    }
  }

  function initAgeGate() {
    var gate = els.gate;
    if (!gate) return;
    if (isAgeOk()) { gate.remove(); return; }

    els.app.inert = true;
    els.skip.hidden = true;
    document.body.classList.add('is-locked');

    var emitter = 0;
    whenFieldReady(function () {
      if (isAgeOk()) return;
      emitter = Field.addEmitter({
        anchor: gate.querySelector('.age-gate__coal'), point: [0.5, 0.2], rate: 4, colors: ['#f4ebdf', '#ebcda4', '#d9c3a8'],
        r1: [60, 150], life: [3, 5], speed: [25, 50], alpha: 0.16, turb: 50, buoy: 16
      });
    });

    var ask = document.getElementById('age-ask');
    var denied = document.getElementById('age-denied');

    gate.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-age]');
      if (!btn) return;
      var answer = btn.getAttribute('data-age');
      if (answer === 'yes') {
        storageSet('localStorage', AGE_KEY, '1');
        gate.classList.add('is-leaving');
        root.classList.add('age-ok');
        els.app.inert = false;
        els.skip.hidden = false;
        document.body.classList.remove('is-locked');
        if (emitter) Field.removeEmitter(emitter);
        document.dispatchEvent(new Event('msp:age-ok'));
        window.setTimeout(function () { gate.remove(); }, FX.reducedMotion() ? 0 : 600);
        focusHeading();
      } else if (answer === 'no') {
        ask.hidden = true;
        denied.hidden = false;
        document.getElementById('age-denied-title').focus();
      } else if (answer === 'back') {
        denied.hidden = true;
        ask.hidden = false;
        gate.querySelector('[data-age="yes"]').focus();
      }
    });

    requestAnimationFrame(function () {
      var yes = gate.querySelector('[data-age="yes"]');
      if (yes && !ask.hidden) yes.focus();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Dim (globalni canvas) kreće tek kad se sadržaj iscrta               */
  /* ------------------------------------------------------------------ */

  var fieldWaiters = [];
  function whenFieldReady(fn) {
    if (Field.ready) fn(); else fieldWaiters.push(fn);
  }

  var fieldStarted = false;
  function startField() {
    // mapa okusa crta svoj dim na canvasu, pa globalni dim ne treba (manje posla za telefon)
    if (fieldStarted || page === 'fmap') return;
    fieldStarted = true;
    Field.init();
    Field.setTrail(true);
    Field.setColors(pageSmoke());
    fieldWaiters.splice(0).forEach(function (fn) { fn(); });
    document.dispatchEvent(new Event('msp:field-ready'));
  }

  /* ------------------------------------------------------------------ */
  /* Provjera podataka (pomaže pri dodavanju novih okusa)                */
  /* ------------------------------------------------------------------ */

  function validateData() {
    var seen = {};
    V.flavors().forEach(function (f) {
      if (!f.id) console.warn('[flavors] Okus bez id-a:', f);
      if (seen[f.id]) console.warn('[flavors] Dupli id: ' + f.id);
      seen[f.id] = 1;
      (f.ingredients || []).forEach(function (i) {
        if (!MSP.hasIllustration(i.illustration)) console.warn('[flavors] Nema ilustracije "' + i.illustration + '" (okus ' + f.id + ').');
      });
      (f.similar || []).forEach(function (id) {
        if (!V.flavorById(id)) console.warn('[flavors] Nepostojeći sličan okus "' + id + '" u ' + f.id);
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Start                                                               */
  /* ------------------------------------------------------------------ */

  var MOUNT = {
    home: mountHome,
    flavor: mountFlavor,
    about: mountAbout,
    notfound: mountNotFound
  };

  function init() {
    // stari link sa # (npr. podijeljen prije prelaska na prave adrese)
    var legacy = legacyHashTarget(location.hash, MSP.lang);
    if (legacy) { location.replace(legacy); return; }

    validateData();
    bindGlobal();
    initAgeGate();
    hideLoader();

    // Dim i animacije kreću tek nakon što je sadržaj iscrtan (brže prvo iscrtavanje).
    // requestAnimationFrame ne okida u skrivenom tabu, pa i tajmer kao rezerva.
    var done = false;
    function afterPaint() {
      if (done) return;
      done = true;
      // Sadržaj je sakriven iza provjere godina, pa efekti stranice čekaju potvrdu
      // (manje posla pri učitavanju; stranica se ionako ne vidi prije toga).
      whenAgeOk(function () {
        startField();
        var mount = MOUNT[page] || (MSP.Pages[page] && MSP.Pages[page].mount);
        if (mount) {
          try { mount(ctx); } catch (e) { console.error(e); }
        }
        FX.microPuffs(document);
      });
    }
    requestAnimationFrame(afterPaint);
    window.setTimeout(afterPaint, 120);

    // Prozor za provjeru godina: dim iz uglja kreće tek kad se sve učita.
    if (!isAgeOk()) {
      var later = function () { window.setTimeout(startField, 1800); };
      if (document.readyState === 'complete') later();
      else window.addEventListener('load', later, { once: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
