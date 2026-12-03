/*
 * MyShishapedia - pogledi (HTML).
 *
 * Ovaj fajl pravi HTML svih stranica kao obične stringove i ne dira DOM.
 * Koristi ga build.mjs (u Node-u, za gotove statične stranice) i browser
 * (za dijelove koji se mijenjaju uživo: pretraga, mikser, kviz, poređenje).
 *
 * Ovisi o: strings.js (MSP.t, MSP.L), data/*.js, illustrations.js (MSP.illustrate...).
 */
(function (root) {
  'use strict';

  var MSP = (root.MSP = root.MSP || {});
  var V = (MSP.V = {});

  function t(k, v) { return MSP.t(k, v); }
  function L(v) { return MSP.L(v); }
  function C() { return MSP.color; }

  /* ------------------------------------------------------------------ */
  /* Adrese                                                              */
  /* ------------------------------------------------------------------ */

  // Dio adrese po jeziku. Slug okusa je isti u oba jezika; slug pojma je po jeziku.
  var SEG = {
    bs: { home: '', flavor: 'okus', mixer: 'mikser', quiz: 'kviz', guide: 'vodic', glossary: 'rjecnik', term: 'rjecnik', gear: 'oprema', about: 'o-nama', notfound: '404',
      collections: 'kolekcije', collection: 'kolekcije', compare: 'poredjenje', comparePair: 'poredjenje', mixes: 'recepti', recipe: 'recepti',
      privacy: 'privatnost', terms: 'uslovi', suggest: 'predlozi-okus', report: 'prijavi-gresku', flavors: 'okusi', search: 'pretraga',
      brands: 'brendovi', brand: 'brendovi', top: 'najbolje-ocijenjeno', shelf: 'moja-polica', session: 'slika-sesije', journal: 'dnevnik-sesija', offline: 'bez-interneta', lounge: 'lounge', loungeInfo: 'za-lounge', tips: 'savjeti', game: 'igra', history: 'evolucija-nargile', chapter: 'evolucija-nargile', articles: 'clanci', article: 'clanci', creators: 'kreatori', creator: 'kreatori', cmix: 'kreatori' },
    de: { home: '', flavor: 'geschmack', mixer: 'mixer', quiz: 'quiz', guide: 'anleitung', glossary: 'glossar', term: 'glossar', gear: 'zubehoer', about: 'ueber-uns', notfound: '404',
      collections: 'kollektionen', collection: 'kollektionen', compare: 'vergleich', comparePair: 'vergleich', mixes: 'mixe', recipe: 'mixe',
      privacy: 'datenschutz', terms: 'nutzungsbedingungen', suggest: 'geschmack-vorschlagen', report: 'fehler-melden', flavors: 'geschmacksrichtungen', search: 'suche',
      brands: 'marken', brand: 'marken', top: 'bestbewertet', shelf: 'mein-regal', session: 'session-foto', journal: 'session-tagebuch', offline: 'offline', lounge: 'lounge', loungeInfo: 'fuer-lounges', tips: 'tipps', game: 'spiel', history: 'shisha-geschichte', chapter: 'shisha-geschichte', articles: 'artikel', article: 'artikel', creators: 'creator', creator: 'creator', cmix: 'creator' },
    ru: { home: '', flavor: 'vkus', mixer: 'mikser', quiz: 'test', guide: 'gid', glossary: 'slovar', term: 'slovar', gear: 'aksessuary', about: 'o-nas', notfound: '404',
      collections: 'kollekcii', collection: 'kollekcii', compare: 'sravnenie', comparePair: 'sravnenie', mixes: 'miksy', recipe: 'miksy',
      privacy: 'konfidencialnost', terms: 'usloviya', suggest: 'predlozhit-vkus', report: 'soobshchit-ob-oshibke', flavors: 'vkusy', search: 'poisk',
      brands: 'brendy', brand: 'brendy', top: 'luchshie', shelf: 'moya-polka', session: 'foto-sessii', journal: 'dnevnik-sessiy', offline: 'offline', lounge: 'lounge', loungeInfo: 'dlya-lounge', tips: 'sovety', game: 'igra', history: 'istoriya-kalyana', chapter: 'istoriya-kalyana', articles: 'stati', article: 'stati', creators: 'kreatory', creator: 'kreatory', cmix: 'kreatory' },
    en: { home: '', flavor: 'flavor', mixer: 'mixer', quiz: 'quiz', guide: 'guide', glossary: 'glossary', term: 'glossary', gear: 'gear', about: 'about', notfound: '404',
      collections: 'collections', collection: 'collections', compare: 'compare', comparePair: 'compare', mixes: 'mixes', recipe: 'mixes',
      privacy: 'privacy', terms: 'terms', suggest: 'suggest-flavor', report: 'report-issue', flavors: 'flavors', search: 'search',
      brands: 'brands', brand: 'brands', top: 'top-rated', shelf: 'my-shelf', session: 'session-photo', journal: 'session-journal', offline: 'offline', lounge: 'lounge', loungeInfo: 'for-lounges', tips: 'tips', game: 'game', history: 'hookah-history', chapter: 'hookah-history', articles: 'articles', article: 'articles', creators: 'creators', creator: 'creators', cmix: 'creators' }
  };
  V.SEG = SEG;

  /** Adresa stranice na jeziku `lang`. param: id okusa ili slug pojma. */
  V.urlFor = function (lang, page, param) {
    var s = SEG[lang][page];
    var p = '/' + lang + '/' + (s ? s + '/' : '');
    if (param) p += encodeURIComponent(param) + '/';
    return p;
  };

  V.url = function (page, param) { return V.urlFor(MSP.lang, page, param); };
  /** Skraćuje tekst na najviše `max` znakova (opis za pretraživače), na granici riječi. */
  V.clipText = function (s, max) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    max = max || 155;
    if (s.length <= max) return s;
    var cut = s.slice(0, max - 3);
    var sp = cut.lastIndexOf(' ');
    return cut.slice(0, sp > 60 ? sp : cut.length).replace(/[\s,.;:-]+$/, '') + '...';
  };
  /** Ime parametra za korak vodiča u adresi (?korak=, ?step=, ?schritt=). */
  V.stepParam = function (lang) { return { bs: 'korak', de: 'schritt' }[lang || MSP.lang] || 'step'; };
  /** Ime parametra za okus u adresi forme za grešku (?okus=, ?flavor=, ?geschmack=). */
  V.flavorParam = function (lang) { return { bs: 'okus', de: 'geschmack' }[lang || MSP.lang] || 'flavor'; };

  /** Slug stavke na jeziku; jezik bez svog sluga (npr. njemački) koristi engleski. */
  V.slugOf = function (o, lang) {
    var sl = o && o.slug;
    if (!sl || typeof sl !== 'object') return sl;
    var l = lang || MSP.lang;
    return sl[l] || sl.en || sl.bs;
  };

  V.termSlug = function (g, lang) {
    return (g.slug && V.slugOf(g, lang)) || g.id;
  };

  V.termUrl = function (idOrTerm, lang) {
    var g = typeof idOrTerm === 'string' ? V.glossaryById(idOrTerm) : idOrTerm;
    if (!g) return V.urlFor(lang || MSP.lang, 'glossary');
    return V.urlFor(lang || MSP.lang, 'term', V.termSlug(g, lang));
  };

  /** Slika sesije sa unaprijed izabranim okusima: parts = [[idOkusa, postotak], ...]. */
  V.sessionUrl = function (parts, lang) {
    return V.urlFor(lang || MSP.lang, 'session') + '?m=' + parts.map(function (p) { return encodeURIComponent(p[0]) + ':' + p[1]; }).join(',');
  };
  V.flavorUrl = function (f, lang) { return V.urlFor(lang || MSP.lang, 'flavor', f.id); };

  V.guideStepUrl = function (n, lang) {
    lang = lang || MSP.lang;
    return V.urlFor(lang, 'guide') + '?' + V.stepParam(lang) + '=' + n;
  };

  /**
   * Okus koji služi samo za hlađenje (mixRole: 'cooler', npr. Supernova) ide u miks u malom omjeru:
   * vraća udio okusa a (20 ako je a "hladnjak", 80 ako je b), inače null.
   */
  V.coolerRatio = function (a, b) {
    var ca = a && a.mixRole === 'cooler';
    var cb = b && b.mixRole === 'cooler';
    if (ca && !cb) return 20;
    if (cb && !ca) return 80;
    return null;
  };

  V.mixUrl = function (a, b, r, lang) {
    r = V.coolerRatio(a, b) || r;
    return V.urlFor(lang || MSP.lang, 'mixer') + '?a=' + encodeURIComponent(a.id) + '&b=' + encodeURIComponent(b.id) + '&r=' + r;
  };

  /* ------------------------------------------------------------------ */
  /* Pomoćne                                                             */
  /* ------------------------------------------------------------------ */

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  V.esc = esc;

  function clamp(v, a, b) {
    v = Number(v);
    if (Number.isNaN(v)) v = 0;
    return Math.min(b, Math.max(a, v));
  }
  V.clamp = clamp;

  /** Mala slova, bez dijakritika (č ć š ž -> c c s z, đ -> dj, й -> и, ё -> е), bez interpunkcije; ćirilica ostaje (ruska pretraga). */
  function normalize(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/đ/g, 'dj')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9а-я]+/g, ' ')
      .trim();
  }
  V.normalize = normalize;

  V.formatNum = function (v) {
    var s = (Math.round(v * 10) / 10).toString();
    return MSP.decComma() ? s.replace('.', ',') : s;
  };

  var ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    filter: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    arrowUpRight: '<path d="M7 17 17 7M8.5 7H17v8.5"/>',
    alert: '<path d="M10.3 4.2 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4M12 17h.01"/>',
    leaf: '<path d="M5 19c0-8.3 5.6-14 14-14 0 8.4-5.7 14-14 14z"/><path d="M5 19l8-8"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/>',
    mix: '<circle cx="9" cy="12" r="5.5"/><circle cx="15" cy="12" r="5.5"/>',
    // naš znak (tri pramena dima) umjesto zvjezdica
    spark: '<path d="M7 20.5c-2.2-3 2.2-4.5 0-7.5s1.5-5 1.5-5"/><path d="M12 21.5c-2.3-3.4 2.6-4.9.4-8.3s1.5-5.6 1.5-5.6"/><path d="M17 20c-1.9-2.6 1.9-3.8 0-6.4s1.1-4.1 1.1-4.1"/>',
    flake: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="m9.5 3.5 2.5 2 2.5-2M9.5 20.5l2.5-2 2.5 2M3 10.2l3.2.4 1-2.9M17.8 15.9l-1 2.9 3.2.4M3 13.8l3.2-.4 1 2.9M17.8 8.1l-1-2.9 3.2-.4"/>',
    wisp: '<path d="M8 20c-3-4 3-6 0-10s2-7 2-7"/><path d="M14 21c-3-4.5 3.5-6.5 0-11s2.5-7 2.5-7"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
    jar: '<rect x="7.5" y="2.5" width="9" height="3.5" rx="1"/><path d="M7 6h10v1.2c1.2.9 2 2.3 2 3.8V19a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 19v-8c0-1.5.8-2.9 2-3.8z"/><path class="icon__fill" d="M7.5 12.5h9V19a.8.8 0 0 1-.8.8H8.3a.8.8 0 0 1-.8-.8z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    camera: '<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.8l1.4-2h4.6l1.4 2h1.8A2.5 2.5 0 0 1 20 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.6"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m4 17 4.5-4.5 3.5 3.5 2.5-2.5 5.5 5.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5"/>',
    expand: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
    book: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5v-15z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3M9 7.5h6M9 11h4"/>',
    pencil: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    upload: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
    move: '<path d="M12 3v18M3 12h18M12 3l-2.5 2.5M12 3l2.5 2.5M12 21l-2.5-2.5M12 21l2.5-2.5M3 12l2.5-2.5M3 12l2.5 2.5M21 12l-2.5-2.5M21 12l-2.5 2.5"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.1"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    star: '<path d="m12 3.2 2.7 5.5 6 .9-4.35 4.25 1.03 6L12 17l-5.38 2.85 1.03-6L3.3 9.6l6-.9z"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    chevronRight: '<path d="m9 6 6 6-6 6"/>',
    compare: '<path d="M12 3v18M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
    flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 14h9"/>',
    bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>',
    glossary: '<path d="M4 19 9 5l5 14M6 14h6M15 13.5a3 3 0 1 1 6 0V19M21 16.5a3 3 0 1 1-6 0"/>',
    news: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>',
    hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9"/>',
    lounge: '<path d="M3 21V9l9-6 9 6v12"/><path d="M9 21v-6h6v6"/>',
    sparkle: '<path d="M7 20.5c-2.2-3 2.2-4.5 0-7.5s1.5-5 1.5-5"/><path d="M12 21.5c-2.3-3.4 2.6-4.9.4-8.3s1.5-5.6 1.5-5.6"/><path d="M17 20c-1.9-2.6 1.9-3.8 0-6.4s1.1-4.1 1.1-4.1"/>',
    hookah: '<path d="M12 2v3M9 5h6l-1 3h-4zM12 8v5M8 13h8l1 3a5 5 0 0 1-10 0z"/>'
  };

  function icon(name, cls) {
    return '<svg class="icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + ICONS[name] + '</svg>';
  }
  V.icon = icon;

  /* ------------------------------------------------------------------ */
  /* Podaci                                                              */
  /* ------------------------------------------------------------------ */

  V.PROFILE_KEYS = ['sweetness', 'freshness', 'fruitiness', 'cooling', 'strength'];
  var VASE_KEYS = ['sweetness', 'freshness', 'fruitiness'];

  V.brands = function () { return root.BRANDS || []; };
  V.brandBySlug = function (slug) {
    return V.brands().filter(function (b) { return b.slug === slug; })[0] || null;
  };

  /**
   * U data/flavors.js okus ima brand: '<slug brenda>'. Pri prvom čitanju se slug premjesti
   * u brandId, a u brand se upiše ime brenda za prikaz (pa ostatak koda samo ispisuje f.brand).
   */
  function linkBrands(list) {
    if (list._brandsLinked || !root.BRANDS) return list;
    list.forEach(function (f) {
      if (f.brandId) return;
      f.brandId = f.brand;
      var b = V.brandBySlug(f.brand);
      f.brand = b ? b.name : f.brand;
    });
    list._brandsLinked = true;
    return list;
  }

  V.flavors = function () { return linkBrands(root.FLAVORS || []); };
  V.brandOf = function (f) { return V.brandBySlug(f.brandId || f.brand); };
  V.brandFlavors = function (b) { return V.flavors().filter(function (f) { return f.brandId === b.slug; }); };
  V.brandUrl = function (b, lang) { return V.urlFor(lang || MSP.lang, 'brand', b.slug); };

  /** Vrsta lista: 'light' (svijetli) ili 'dark' (tamni); pojmovi u rječniku. */
  V.LEAF_TERM = { light: 'svijetli-list', dark: 'tamni-list' };
  V.leafOf = function (f) { return f.leaf === 'dark' ? 'dark' : 'light'; };

  /**
   * Slični okusi podijeljeni po vrsti lista: { light: [...], dark: [...] }, najviše n u svakoj grupi.
   * Okusi koje je urednik označio kao slične (f.similar) idu prvi, ostali po profilu, sastojcima i tagovima.
   */
  V.similarByLeaf = function (f, n) {
    var keys = ['sweetness', 'freshness', 'fruitiness', 'cooling', 'strength'];
    var ings = function (x) { return (x.ingredients || []).map(function (i) { return i.illustration; }); };
    var jac = function (a, b) {
      if (!a.length && !b.length) return 0;
      var inter = a.filter(function (x) { return b.indexOf(x) !== -1; }).length;
      return inter / (a.length + b.length - inter);
    };
    var top = function (x) { var i = V.byIntensity(x)[0]; return i ? i.illustration : ''; };
    var picked = f.similar || [];
    var scored = V.flavors().filter(function (x) { return x.id !== f.id; }).map(function (x) {
      var d = 0;
      keys.forEach(function (k) { var v = ((f.profile || {})[k] || 0) - ((x.profile || {})[k] || 0); d += v * v; });
      var score = 0.35 * (1 - Math.sqrt(d) / Math.sqrt(keys.length * 100)) +
        0.25 * jac(ings(f), ings(x)) +
        0.2 * (top(f) && top(f) === top(x) ? 1 : 0) +
        0.2 * jac(f.tags || [], x.tags || []) +
        (picked.indexOf(x.id) !== -1 ? 1 : 0);
      return { f: x, s: score };
    }).sort(function (a, b) { return b.s - a.s || a.f.name.localeCompare(b.f.name); });
    var out = { light: [], dark: [] };
    scored.forEach(function (o) { var k = V.leafOf(o.f); if (out[k].length < n) out[k].push(o.f); });
    return out;
  };
  /** Naziv okusa; ako isti naziv ima više brendova (npr. "Cola", "Mint"), dodaje se i brend. */
  V.uniqueName = function (f) {
    var same = V.flavors().filter(function (x) { return x.name === f.name; }).length;
    return same > 1 ? f.brand + ' ' + f.name : f.name;
  };
  V.flavorById = function (id) {
    return V.flavors().filter(function (f) { return f.id === id; })[0] || null;
  };
  V.glossary = function () { return root.GLOSSARY || []; };
  V.glossaryById = function (id) {
    return V.glossary().filter(function (g) { return g.id === id; })[0] || null;
  };
  V.glossaryBySlug = function (slug, lang) {
    return V.glossary().filter(function (g) { return V.termSlug(g, lang) === slug; })[0] || null;
  };

  V.byIntensity = function (f) {
    return (f.ingredients || []).slice().sort(function (a, b) { return (b.intensity || 0) - (a.intensity || 0); });
  };

  /** Tekst za pretragu okusa na OBA jezika ("mint" i "menta" nalaze isto). */
  V.searchText = function (f) {
    var parts = [f.brand, f.name, f.id];
    // jezici čiji tekstovi su učitani (njemački rječnik je samo na njemačkim stranicama)
    var langs = MSP.LANGS.filter(function (l) { return MSP.strings[l]; });
    (f.ingredients || []).forEach(function (i) { langs.forEach(function (l) { parts.push(MSP.L(i.name, l)); }); });
    (f.tags || []).forEach(function (tag) {
      langs.forEach(function (l) { parts.push((MSP.strings[l].tags || {})[tag] || tag); });
    });
    langs.forEach(function (l) { parts.push(MSP.L(f.shortDescription, l)); });
    var text = normalize(parts.join(' '));
    return text + ' ' + text.replace(/dj/g, 'd');
  };

  V.matchesQuery = function (f, query) {
    var q = normalize(query);
    if (!q) return true;
    if (!f._search) f._search = V.searchText(f);
    if (!f._compact) f._compact = normalize(f.brand + ' ' + f.name).replace(/ /g, '');
    var all = q.split(' ').every(function (tok) { return f._search.indexOf(tok) !== -1; });
    return all || f._compact.indexOf(q.replace(/ /g, '')) !== -1;
  };

  function allIngredients() {
    var seen = {};
    var out = [];
    V.flavors().forEach(function (f) {
      V.byIntensity(f).forEach(function (ing) {
        if (!seen[ing.illustration]) { seen[ing.illustration] = 1; out.push(ing); }
      });
    });
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* Teme (boje po okusu) i kontrast                                     */
  /* ------------------------------------------------------------------ */

  V.HOME_PALETTE = { primary: '#f2a33c', secondary: '#d9643f', accent: '#f2a33c', background: '#140f0c', text: '#f4ebdf' };

  /**
   * Iz palete pravi kompletnu temu. Svaka boja teksta se provjerava i po potrebi
   * potamni/posvijetli dok ne dobije kontrast od najmanje 4.5:1.
   */
  V.computeTheme = function (p, isHome) {
    var c = C();
    var bg = p.background;
    var isLight = c.contrast(bg, '#000000') >= c.contrast(bg, '#ffffff');
    // Tamna shema: svijetli tekst ne može biti svjetliji od bijelog, pa po potrebi malo potamni
    // pozadinu, da i najsvjetlija površina (surface2) ima kontrast od najmanje 4.6:1 prema bijelom.
    for (var guard = 0; !isLight && guard < 24 && c.contrast('#ffffff', c.mix(bg, '#ffffff', 0.09)) < 4.6; guard++) {
      bg = c.darken(bg, 0.04);
    }
    var surface = isLight ? c.mix(bg, '#ffffff', 0.38) : c.mix(bg, '#ffffff', 0.05);
    var surface2 = isLight ? c.mix(bg, '#ffffff', 0.6) : c.mix(bg, '#ffffff', 0.09);
    var text = c.ensureContrast(p.text, [bg, surface, surface2], 4.6);
    var muted = c.ensureContrast(c.mix(text, bg, 0.3), [bg, surface, surface2], 4.6);
    var accentInk = c.ensureContrast(p.accent, [bg, surface], 4.6);
    var onAccent = c.contrast(p.accent, '#ffffff') >= c.contrast(p.accent, '#16100a') ? '#ffffff' : '#16100a';
    var accentFill = c.ensureContrast(p.accent, onAccent, 4.5);
    var barA = [p.accent, p.primary, p.secondary].sort(function (a, b) {
      return c.contrast(b, surface2) - c.contrast(a, surface2);
    })[0];
    barA = c.ensureContrast(barA, [surface, surface2], 3);

    var hk;
    if (isHome) {
      hk = { line: '#e9dccb', hi: '#d9b98a', lo: '#3a2c22', glass: '#f4ebdf', water: '#f2a33c', hose: '#2b201a', smoke: '#f4ebdf' };
    } else if (isLight) {
      hk = { line: c.mix(text, bg, 0.15), hi: c.mix(bg, '#ffffff', 0.72), lo: c.mix(text, bg, 0.45), glass: '#ffffff', water: p.water || p.accent, hose: c.mix(text, bg, 0.3), smoke: '#ffffff' };
    } else {
      hk = { line: c.mix(text, bg, 0.2), hi: c.mix(p.secondary, '#ffffff', 0.35), lo: c.mix(bg, '#000000', 0.2), glass: text, water: p.water || p.accent, hose: c.mix(bg, '#000000', 0.35), smoke: c.lighten(p.secondary, 0.5) };
    }
    var smoke = p.smoke && p.smoke.length ? p.smoke : isHome
      ? ['#f4ebdf', '#ebcda4', '#d9c3a8']
      : isLight
        ? ['#ffffff', c.mix(bg, '#ffffff', 0.55), c.mix(bg, text, 0.16), c.mix(p.primary, text, 0.12)]
        : [c.lighten(p.primary, 0.45), c.lighten(p.secondary, 0.4), c.lighten(p.accent, 0.55), '#e9e4ff'];

    return {
      scheme: isLight ? 'light' : 'dark',
      bg: bg, surface: surface, surface2: surface2, text: text, muted: muted,
      primary: p.primary, secondary: p.secondary, accent: p.accent,
      accentInk: accentInk, accentFill: accentFill, onAccent: onAccent,
      barA: barA, barB: c.mix(barA, text, 0.35),
      hk: hk, smoke: smoke,
      veil: isLight ? c.mix(bg, '#ffffff', 0.45) : c.mix(bg, '#d9cfc4', 0.22)
    };
  };

  var themeCache = {};
  V.themeFor = function (f) {
    var key = f ? f.id : '__home';
    if (!themeCache[key]) themeCache[key] = V.computeTheme(f ? f.palette : V.HOME_PALETTE, !f);
    return themeCache[key];
  };

  V.THEME_VARS = {
    '--c-bg': 'bg', '--c-surface': 'surface', '--c-surface-2': 'surface2', '--c-text': 'text', '--c-muted': 'muted',
    '--c-primary': 'primary', '--c-secondary': 'secondary', '--c-accent': 'accent', '--c-accent-ink': 'accentInk',
    '--c-accent-fill': 'accentFill', '--c-on-accent': 'onAccent', '--c-bar-a': 'barA', '--c-bar-b': 'barB'
  };

  /** Inline style za <html>, da stranica od prvog iscrtavanja ima boje svog okusa. */
  V.themeStyle = function (th) {
    return Object.keys(V.THEME_VARS).map(function (k) { return k + ':' + th[V.THEME_VARS[k]]; }).join(';') + ';color-scheme:' + th.scheme;
  };

  V.hookahVars = function (th) {
    return '--hk-line:' + th.hk.line + ';--hk-metal-hi:' + th.hk.hi + ';--hk-metal-lo:' + th.hk.lo +
      ';--hk-glass:' + th.hk.glass + ';--hk-water:' + th.hk.water + ';--hk-hose:' + th.hk.hose + ';--hk-smoke:' + th.hk.smoke;
  };

  /* ------------------------------------------------------------------ */
  /* Lebdeći sastojci (desktop i mobilni raspored; CSS prikaže pravi)     */
  /* ------------------------------------------------------------------ */

  var FLAVOR_SLOTS = {
    desktop: [
      { x: -1.5, y: 21, s: 10, d: 0.55, r: -16 },
      { x: 38, y: 94, s: 8, d: 0.8, r: 22 },
      { x: 3, y: 82, s: 12, d: 0.4, r: 14 },
      { x: 56, y: 10, s: 5.5, d: 0.16, r: 36, far: true },
      { x: 28, y: 7, s: 5, d: 0.12, r: -12, far: true },
      { x: 99, y: 46, s: 6, d: 0.22, r: 10, far: true }
    ],
    mobile: [
      { x: 9, y: 58, s: 17, d: 0.5, r: -16 },
      { x: 90, y: 42, s: 11, d: 0.4, r: 20, far: true },
      { x: 10, y: 90, s: 12, d: 0.3, r: 22, far: true },
      { x: 92, y: 3, s: 10, d: 0.2, r: -8, far: true }
    ]
  };
  function floatersSet(ingredients, slots, cls) {
    if (!ingredients.length) return '';
    return slots.map(function (slot, i) {
      var ing = ingredients[i % ingredients.length];
      var dur = (7 + ((i * 1.7) % 4)).toFixed(1);
      var delay = (-(i * 1.3) % 5).toFixed(1);
      return (
        '<div class="floater ' + cls + (slot.far ? ' floater--far' : '') + '" data-depth="' + slot.d + '" style="' +
          '--x:' + slot.x + '%;--y:' + slot.y + '%;--s:' + slot.s + ';--r:' + slot.r + 'deg;' +
          '--dur:' + dur + 's;--delay:' + delay + 's;--i:' + i + '">' +
          '<div class="floater__bob"><div class="floater__pop">' + MSP.illustrate(ing.illustration, { color: ing.color }) + '</div></div>' +
        '</div>'
      );
    }).join('');
  }

  function floaters(ingredients, slotSet) {
    return '<div class="floaters" aria-hidden="true">' +
      floatersSet(ingredients, slotSet.desktop, 'floater--d') +
      floatersSet(ingredients, slotSet.mobile, 'floater--m') +
      '</div>';
  }

  /* ------------------------------------------------------------------ */
  /* Nargila                                                             */
  /* ------------------------------------------------------------------ */

  var hookahCount = 0;

  V.hookahStage = function (th, drops) {
    hookahCount += 1;
    var hintId = 'pull-hint-' + hookahCount;
    var dropsHTML = '';
    if (drops && drops.length) {
      dropsHTML = '<div class="drops" aria-hidden="true">' + drops.map(function (ing, i) {
        var dx = (i % 2 ? 1 : -1) * (20 + i * 14);
        return '<span class="drop" style="--d:' + (1.15 + i * 0.22).toFixed(2) + ';--dx:' + dx + 'px;--r:' + (i * 57 % 90 - 45) + 'deg">' +
          MSP.illustrate(ing.illustration, { color: ing.color }) + '</span>';
      }).join('') + '</div>';
    }
    return (
      '<div class="hookah-wrap" style="' + V.hookahVars(th) + '">' +
        '<div class="hookah" data-hookah>' + MSP.hookah({ label: t('hookah.label') }) + dropsHTML + '</div>' +
        '<div class="pull-ui">' +
          '<button type="button" class="pull" aria-pressed="false" aria-describedby="' + hintId + '">' +
            '<span class="pull__coal" aria-hidden="true">' + MSP.coal() + '</span>' +
            '<span class="pull__text">' + esc(t('hookah.pull')) + '</span>' +
          '</button>' +
          '<div class="pull__meter-wrap" aria-hidden="true"><span class="pull__meter-label">' + esc(t('hookah.strength')) + '</span><span class="pull__track"><span class="pull__meter"></span></span></div>' +
          '<p class="pull__hint" id="' + hintId + '">' + esc(t('hookah.hint')) + '</p>' +
        '</div>' +
      '</div>'
    );
  };

  /* ------------------------------------------------------------------ */
  /* Ocjene (zvjezdice; brojke popunjava js/ratings.js u browseru)       */
  /* ------------------------------------------------------------------ */

  /**
   * Prazno mjesto za prosjek ocjena na kartici (apsolutno pozicionirano, pa ne pomjera
   * ništa kad se popuni ili ostane prazno). js/ratings.js ga popuni kad stignu ocjene.
   */
  V.rateSlot = function (kind, id, cls) {
    return '<span class="rpill' + (cls ? ' ' + cls : '') + '" data-rate-slot="' + kind + ':' + esc(id) + '"></span>';
  };

  // Najmanji broj ocjena da bi okus ili recept ušao na rang listu (i bio među prvima pri sortiranju po ocjeni).
  V.TOP_MIN = 3;

  /**
   * Poredak po ocjeni: prvo stavke sa bar TOP_MIN ocjena (veći prosjek, pa više ocjena),
   * zatim one sa manje ocjena, a neocijenjene na kraju. get(x) vraća { avg, count } ili null.
   */
  V.compareRated = function (a, b, get) {
    var ra = get(a), rb = get(b);
    var ta = !ra || !ra.count ? 2 : ra.count >= V.TOP_MIN ? 0 : 1;
    var tb = !rb || !rb.count ? 2 : rb.count >= V.TOP_MIN ? 0 : 1;
    if (ta !== tb) return ta - tb;
    if (ta === 2) return 0;
    return (rb.avg - ra.avg) || (rb.count - ra.count);
  };

  /** Zvjezdice na stranici okusa i recepta: prosjek, broj ocjena i ocjenjivanje (bez JS-a se ne prikazuje). */
  V.rateWidget = function (kind, id, name, i) {
    var lid = 'rate-label';
    var stars = '';
    for (var n = 1; n <= 5; n++) {
      stars += '<button type="button" class="rate__star" data-v="' + n + '" aria-pressed="false" aria-label="' + esc(t('ratings.starLabel', { n: n })) + '" style="--n:' + n + '">' + icon('star') + '</button>';
    }
    return (
      '<div class="rate anim-in is-loading" style="--i:' + (i || 0) + '" data-rate-widget="' + kind + ':' + esc(id) + '" data-rate-name="' + esc(name) + '">' +
        '<div class="rate__sum">' +
          '<span class="rate__avg" aria-hidden="true">0,0</span>' +
          '<span class="rate__meter" aria-hidden="true"><span class="rate__meter-fill"></span></span>' +
          '<span class="rate__count"></span>' +
        '</div>' +
        '<div class="rate__me">' +
          '<p class="rate__label" id="' + lid + '">' + esc(t(kind === 'recipe' ? 'ratings.rateRecipe' : 'ratings.rateFlavor')) + '</p>' +
          '<div class="rate__stars" role="group" aria-labelledby="' + lid + '">' + stars + '</div>' +
        '</div>' +
        '<p class="rate__msg" role="status" aria-live="polite"></p>' +
        '<div class="rate__ts"></div>' +
      '</div>'
    );
  };

  /* ------------------------------------------------------------------ */
  /* Kartica okusa                                                       */
  /* ------------------------------------------------------------------ */

  var CARD_LAYOUTS = {
    1: [{ x: 50, y: 42, s: 44, r: -8, d: 1 }],
    2: [{ x: 40, y: 46, s: 40, r: -14, d: 0.7 }, { x: 63, y: 38, s: 36, r: 16, d: 1.3 }],
    3: [{ x: 36, y: 48, s: 38, r: -12, d: 0.7 }, { x: 62, y: 34, s: 34, r: 14, d: 1.2 }, { x: 70, y: 58, s: 28, r: -20, d: 1.6 }],
    4: [{ x: 34, y: 50, s: 35, r: -12, d: 0.7 }, { x: 60, y: 33, s: 31, r: 14, d: 1.2 }, { x: 71, y: 58, s: 27, r: -20, d: 1.5 }, { x: 42, y: 24, s: 22, r: 24, d: 1.8 }]
  };

  V.card = function (f, headingTag) {
    var h = headingTag || 'h3';
    var th = V.themeFor(f);
    var ings = V.byIntensity(f).slice(0, 4);
    var layout = CARD_LAYOUTS[ings.length] || CARD_LAYOUTS[4];
    var art = ings.map(function (ing, i) {
      var p = layout[i];
      return '<span class="card__ing" style="--x:' + p.x + '%;--y:' + p.y + '%;--s:' + p.s + '%;--r:' + p.r + 'deg;--d:' + p.d + ';--i:' + i + '">' +
        MSP.illustrate(ing.illustration, { color: ing.color }) + '</span>';
    }).join('');
    var names = (f.ingredients || []).map(function (i) { return esc(L(i.name)); }).join('<span class="dot" aria-hidden="true"> · </span>');
    return (
      // boje kartice su na omotaču, da ih ima i dugme za policu (ono je van linka)
      '<div class="cardbox" style="' +
        '--card-bg:' + th.bg + ';--card-surface:' + th.surface + ';--card-text:' + th.text + ';--card-muted:' + th.muted + ';' +
        '--card-accent:' + th.accentInk + ';--card-primary:' + th.primary + ';--card-secondary:' + th.secondary + ';--card-glow:' + th.surface2 + '">' +
      '<a class="card" href="' + V.flavorUrl(f) + '" data-fid="' + esc(f.id) + '" data-veil="' + th.veil + '" data-smoke="' + th.smoke.join(',') + '"' + (f.mood ? ' data-mood="' + esc(f.mood) + '"' : '') + '>' +
        '<span class="card__tilt">' +
          '<span class="card__glow" aria-hidden="true"></span>' +
          '<span class="card__art" aria-hidden="true"><span class="card__bowl">' + MSP.hookahBowl() + '</span>' + art + '</span>' +
          '<span class="card__body">' +
            '<span class="card__top"><span class="card__brand">' + esc(f.brand) + V.verifiedBadge(f, 'card') + '</span>' + V.leafChip(f) + '</span>' +
            '<' + h + ' class="card__name" style="--len:' + String(f.name).length + ';--wlen:' + String(f.name).split(/\s+/).reduce(function (m, w) { return Math.max(m, w.length); }, 1) + '">' + esc(f.name) + '</' + h + '>' +
            '<span class="card__ings">' + names + '</span>' +
          '</span>' +
          '<span class="card__arrow" aria-hidden="true">' + icon('arrowUpRight') + '</span>' +
          V.rateSlot('flavor', f.id, 'rpill--card') +
          '<span class="card__glare" aria-hidden="true"></span>' +
        '</span>' +
      '</a>' +
      V.shelfButton(f, 'card') +
      '</div>'
    );
  };

  /**
   * Dugme "Dodaj na policu" / "Ukloni sa police" (js/shelf.js ga oživi; bez JS-a se ne prikazuje).
   * variant 'card': okruglo dugme na kartici; 'btn': dugme sa tekstom na stranici okusa.
   * U browseru (MSP.Shelf postoji) odmah dobije tačno stanje, pa nema treptanja.
   */
  /** Kartica "MyShishapedia kao aplikacija" (js/pwa.js je prikaže samo kad se može instalirati). */
  V.installCard = function () {
    return (
      '<aside class="pwa-card" data-install data-install-card hidden>' +
        '<span class="pwa-card__icon" aria-hidden="true"><img src="/icons/icon-192.png" alt="" width="56" height="56"></span>' +
        '<span class="pwa-card__txt"><b>' + esc(t('pwa.cardTitle')) + '</b><span>' + esc(t('pwa.cardText')) + '</span></span>' +
        '<span class="pwa-card__btns"><button type="button" class="btn btn--primary" data-install-btn>' + icon('download') + '<span>' + esc(t('pwa.install')) + '</span></button>' +
        '<button type="button" class="pwa-card__no" data-install-no>' + esc(t('pwa.notNow')) + '</button></span>' +
      '</aside>'
    );
  };

  V.shelfButton = function (f, variant) {
    var on = !!(MSP.Shelf && MSP.Shelf.has(f.id));
    var name = f.brand + ' ' + f.name;
    var aria = esc(t(on ? 'shelf.removeAria' : 'shelf.addAria', { name: name }));
    if (variant === 'card') {
      return '<button type="button" class="shelf-tog shelf-tog--card" data-shelf="' + esc(f.id) + '" data-name="' + esc(name) + '" aria-pressed="' + on + '" aria-label="' + aria + '" title="' + aria + '">' +
        icon('jar') + '<span class="shelf-tog__badge" aria-hidden="true">' + icon('check') + '</span></button>';
    }
    return '<button type="button" class="btn shelf-tog shelf-tog--btn" data-shelf="' + esc(f.id) + '" data-name="' + esc(name) + '" aria-pressed="' + on + '">' +
      icon('jar') + '<span class="shelf-tog__txt"><span class="shelf-tog__off">' + esc(t('shelf.add')) + '</span><span class="shelf-tog__on">' + esc(t('shelf.remove')) + '</span></span></button>';
  };

  /** Mala oznaka vrste lista (kartice, liste). */
  V.leafChip = function (f, cls) {
    var leaf = V.leafOf(f);
    return '<span class="leaf-chip leaf-chip--' + leaf + (cls ? ' ' + cls : '') + '"><span class="leaf-chip__dot" aria-hidden="true"></span>' + esc(t('leaf.' + leaf)) + '</span>';
  };

  /** Datum provjere sastava (YYYY-MM-DD) u čitljivom obliku. */
  function pad2(n) { n = Number(n); return (n < 10 ? '0' : '') + n; }
  V.verifiedDate = function (d) {
    var p = String(d).split('-');
    if (MSP.lang === 'en') return Number(p[2]) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(p[1]) - 1] + ' ' + p[0];
    if (MSP.lang === 'de' || MSP.lang === 'ru') return pad2(p[2]) + '.' + pad2(p[1]) + '.' + p[0];
    return Number(p[2]) + '. ' + Number(p[1]) + '. ' + p[0] + '.';
  };

  /**
   * Oznaka "Sastav provjerio brend" (polje verified u data/flavors.js, datum YYYY-MM-DD).
   * variant 'card': mala kvačica uz ime brenda; inače pilula sa datumom na stranici okusa.
   * Okus bez polja verified nema oznaku.
   */
  V.verifiedBadge = function (f, variant) {
    if (!f.verified) return '';
    var who = t('verified.by', { name: f.brand });
    if (variant === 'card') return '<span class="vchk" title="' + esc(who) + '">' + icon('check') + '<span class="sr-only">' + esc(who) + '</span></span>';
    return '<p class="vbadge anim-in" style="--i:7">' + icon('check') +
      '<span><b>' + esc(who) + '</b> <span class="vbadge__when">' + esc(t('verified.on', { date: V.verifiedDate(f.verified) })) + '</span></span></p>';
  };

  /** Oznaka vrste lista na stranici okusa: šta znači i link na pojam u rječniku. */
  V.leafNote = function (f) {
    var leaf = V.leafOf(f);
    return (
      '<p class="leafnote leafnote--' + leaf + ' anim-in" style="--i:7">' +
        '<span class="leafnote__icon" aria-hidden="true">' + icon('leaf') + '</span>' +
        '<span class="leafnote__txt"><strong>' + esc(t('leaf.' + leaf)) + '</strong> <span class="leafnote__more">' + esc(t('leaf.' + leaf + 'Note')) + '</span> ' +
          '<a href="' + V.termUrl(V.LEAF_TERM[leaf]) + '">' + esc(t('leaf.more')) + '</a></span>' +
      '</p>'
    );
  };

  /** Stavke mreže okusa (i kartica "uskoro" kad se ne filtrira). */
  V.gridItems = function (list, opts) {
    opts = opts || {};
    var html = list.map(function (f, i) {
      return '<li class="grid__item"' + (opts.reveal ? ' data-reveal' : '') + ' style="--i:' + (i % 3) + '">' + V.card(f, 'h3') + '</li>';
    }).join('');
    if (opts.soon && list.length) {
      html +=
        '<li class="grid__item grid__item--soon"' + (opts.reveal ? ' data-reveal' : '') + ' style="--i:' + (list.length % 3) + '">' +
          '<div class="soon">' +
            '<span class="soon__icon" aria-hidden="true">' + icon('wisp') + '</span>' +
            '<p class="soon__title">' + esc(t('home.comingSoonTitle')) + '</p>' +
            '<p class="soon__text">' + esc(t('home.comingSoonText')) + '</p>' +
          '</div>' +
        '</li>';
    }
    return html;
  };

  /* ------------------------------------------------------------------ */
  /* Header, meni, footer, breadcrumbs, provjera godina                  */
  /* ------------------------------------------------------------------ */

  function logo(extraClass, href) {
    return (
      '<a class="logo' + (extraClass ? ' ' + extraClass : '') + '" href="' + (href || V.url('home')) + '" aria-label="' + esc(t('a11y.homeLink')) + '">' +
        '<span class="logo__my" aria-hidden="true">my</span>' +
        '<span class="logo__shisha" aria-hidden="true">shisha</span>' +
        '<span class="logo__pedia" aria-hidden="true">pedia</span>' +
      '</a>'
    );
  }
  V.logo = logo;

  // Meni: dvije grupe (padajući meniji na desktopu) i pojedinačne stavke.
  var NAV = [
    { group: 'flavors', key: 'groupFlavors', items: [
      { key: 'allFlavors', page: 'flavors', match: ['flavors', 'flavor'] },
      { key: 'brands', page: 'brands', match: ['brands', 'brand'] },
      { key: 'collections', page: 'collections', match: ['collections', 'collection'] },
      { key: 'compare', page: 'compare', match: ['compare', 'comparePair'] },
      { key: 'mixes', page: 'mixes', match: ['mixes', 'recipe'] },
      { key: 'creators', page: 'creators', match: ['creators', 'creator', 'cmix'] },
      { key: 'fmap', page: 'fmap', match: ['fmap'], badge: true },
      { key: 'studio', page: 'studio', match: ['studio'], badge: true },
      { key: 'advent', page: 'advent', match: ['advent'], badge: true },
      { key: 'top', page: 'top', match: ['top'] },
      { key: 'shelf', page: 'shelf', match: ['shelf'] },
      { key: 'session', page: 'session', match: ['session'] },
      { key: 'journal', page: 'journal', match: ['journal'] }
    ] },
    { key: 'mixer', page: 'mixer', match: ['mixer'] },
    { key: 'quiz', page: 'quiz', match: ['quiz'] },
    { key: 'game', page: 'game', match: ['game'], badge: true },
    { group: 'hookah', key: 'groupHookah', items: [
      { key: 'guide', page: 'guide', match: ['guide'] },
      { key: 'glossary', page: 'glossary', match: ['glossary', 'term'] },
      { key: 'gear', page: 'gear', match: ['gear'] },
      { key: 'tips', page: 'tips', match: ['tips'] },
      { key: 'articles', page: 'articles', match: ['articles', 'article'] },
      { key: 'history', page: 'history', match: ['history', 'chapter'] },
      { key: 'bars', page: 'bars', match: ['bars', 'barCity'] },
      { key: 'loungeInfo', page: 'loungeInfo', match: ['loungeInfo', 'lounge'] }
    ] },
    { key: 'about', page: 'about', match: ['about'] }
  ];
  V.NAV = NAV;
  var NAV_HOOKAH = NAV.filter(function (n) { return n.group === 'hookah'; })[0];
  var NAV_GAME = NAV.filter(function (n) { return n.page === 'game'; })[0];
  var NAV_BARS = NAV_HOOKAH.items.filter(function (n) { return n.page === 'bars'; })[0];
  function newBadge(n) { return n.badge ? ' <span class="nav-new">' + esc(t('nav.newBadge')) + '</span>' : ''; }

  function navHref(n, desc) {
    return V.url(n.page) + (n.hash ? n.hash : '');
  }

  function navLink(n, desc, cls, i) {
    var current = n.match.indexOf(desc.page) !== -1;
    return '<li style="--i:' + (i || 0) + '"><a class="' + cls + '" href="' + navHref(n, desc) + '"' + (current ? ' aria-current="page"' : '') + '>' + esc(t('nav.' + n.key)) + newBadge(n) + '</a></li>';
  }

  function navLinks(desc, cls) {
    return NAV.map(function (n, i) {
      if (!n.group) return navLink(n, desc, cls, i);
      var current = n.items.some(function (it) { return it.match.indexOf(desc.page) !== -1; });
      var id = 'nav-drop-' + n.group;
      return (
        '<li class="nav-group' + (current ? ' is-current' : '') + '" style="--i:' + i + '">' +
          '<button type="button" class="' + cls + ' nav-group__btn" aria-expanded="false" aria-controls="' + id + '">' +
            esc(t('nav.' + n.key)) + '<span class="nav-group__chev" aria-hidden="true"></span>' +
          '</button>' +
          '<div class="nav-drop" id="' + id + '"><ul class="nav-drop__list" role="list">' +
            n.items.map(function (it, k) { return navLink(it, desc, 'nav-drop__link', k); }).join('') +
          '</ul></div>' +
        '</li>'
      );
    }).join('');
  }

  /** Mobilni meni: pločice za glavne stranice i dvije kratke liste. */
  /** Stavka menija po stranici (da novi unos u grupi ne pomjeri ostale). */
  function navItem(page) { return NAV[0].items.filter(function (x) { return x.page === page; })[0]; }
  var NAV_FMAP = navItem('fmap');
  var NAV_STUDIO = navItem('studio');
  var NAV_ADVENT = navItem('advent');
  var MENU_TILES = [
    { n: NAV[0].items[0], fx: 'lava', color: '#ff8a3d' },
    { n: NAV[0].items[1], fx: 'ring', color: '#e8457a' },
    { n: NAV[1], fx: 'mix', color: '#3fc1c9' },
    { n: NAV[2], fx: 'quiz', color: '#9b6cf0' }
  ];
  var MENU_LISTS = [
    { key: 'groupDiscover', ic: 'sparkle', color: '#ffb547', items: [
      { n: navItem('collections'), color: '#ffb547', ic: 'layers' }, { n: navItem('compare'), color: '#e8457a', ic: 'compare' },
      { n: navItem('mixes'), color: '#9b6cf0', ic: 'flask' }, { n: navItem('creators'), color: '#f2c230', ic: 'star' },
      { n: navItem('shelf'), color: '#ff6fae', ic: 'bookmark' }, { n: navItem('session'), color: '#7bd389', ic: 'camera' },
      { n: navItem('journal'), color: '#8fc6ff', ic: 'book' }
    ] },
    { key: 'groupHookah', ic: 'hookah', color: '#3fc1c9', items: [
      { n: NAV_HOOKAH.items[0], color: '#3fc1c9', ic: 'compass' }, { n: NAV_HOOKAH.items[3], color: '#2fae78', ic: 'bulb' },
      { n: NAV_HOOKAH.items[2], color: '#c58a52', ic: 'wrench' }, { n: NAV_HOOKAH.items[1], color: '#a99a8a', ic: 'glossary' },
      { n: NAV_HOOKAH.items[4], color: '#e2541b', ic: 'news' }, { n: NAV_HOOKAH.items[5], color: '#e0b25e', ic: 'hourglass' },
      { n: NAV_HOOKAH.items.filter(function (x) { return x.page === 'loungeInfo'; })[0], color: '#f2a33c', ic: 'lounge' }
    ] }
  ];

  function isCurrent(n, desc) { return n.match.indexOf(desc.page) !== -1; }
  function curAttr(n, desc) { return isCurrent(n, desc) ? ' aria-current="page"' : ''; }

  function menuTileFx(fx) {
    if (fx === 'lava') return '<span class="mfx mfx--lava"><i></i><b></b></span>';
    if (fx === 'mix') return '<span class="mfx mfx--mix"><i></i><b></b></span>';
    if (fx === 'quiz') return '<span class="mfx mfx--quiz"><em>?</em><i></i><i></i><i></i></span>';
    var names = V.brands().slice(0, 6).map(function (b) { return b.name.toUpperCase(); }).join(' · ') + ' · ';
    return (
      '<span class="mfx mfx--ring"><svg viewBox="0 0 100 100" focusable="false">' +
        '<defs><path id="mring-path" d="M50 50m-37 0a37 37 0 1 1 74 0a37 37 0 1 1-74 0"/></defs>' +
        '<text><textPath href="#mring-path" textLength="232" lengthAdjust="spacingAndGlyphs">' + esc(names) + '</textPath></text>' +
      '</svg><em>' + V.brands().length + '</em></span>'
    );
  }

  function menuTileSub(n) {
    if (n.page === 'flavors') return MSP.plural('collections.count', V.flavors().length);
    if (n.page === 'brands') return MSP.plural('brands.count', V.brands().length);
    return t('nav.' + n.page + 'Sub');
  }

  function menuBody(desc) {
    var k = 0;
    var tiles = MENU_TILES.map(function (tl) {
      return (
        '<a class="menu-link mtile mtile--' + tl.fx + '" href="' + navHref(tl.n, desc) + '"' + curAttr(tl.n, desc) + ' style="--tc:' + tl.color + ';--i:' + (k++) + '">' +
          menuTileFx(tl.fx) +
          '<span class="mtile__name">' + esc(t('nav.' + tl.n.key)) + '</span>' +
          '<span class="mtile__sub">' + esc(menuTileSub(tl.n)) + '</span>' +
        '</a>'
      );
    }).join('');
    var lists = MENU_LISTS.map(function (g, gi) {
      var id = 'mgroup-' + gi;
      return (
        '<div class="mlist" style="--i:' + (k + 3) + ';--gc:' + g.color + '">' +
          '<p class="mlist__title" id="' + id + '">' + icon(g.ic) + '<span>' + esc(t('nav.' + g.key)) + '</span><em aria-hidden="true">' + g.items.length + '</em></p>' +
          '<ul role="list" aria-labelledby="' + id + '">' +
            g.items.map(function (it) {
              return '<li><a class="menu-link mlist__link" href="' + navHref(it.n, desc) + '"' + curAttr(it.n, desc) + ' style="--dc:' + it.color + '">' + icon(it.ic, 'mlist__ic') + '<span>' + esc(t('nav.' + it.n.key)) + '</span>' + icon('chevronRight', 'mlist__go') + '</a></li>';
            }).join('') +
          '</ul>' +
        '</div>'
      );
    }).join('');
    return (
      '<a class="msearch" href="' + V.url('search') + '" data-gsearch style="--i:0">' + icon('search') +
        '<span class="msearch__text"><span class="msearch__hint">' + esc(t('nav.menuSearch')) + '</span><span class="msearch__typed" aria-hidden="true"></span></span>' +
      '</a>' +
      '<div class="mtiles">' + tiles + '</div>' +
      '<button type="button" class="msurprise" style="--i:' + (k++) + '">' +
        '<span class="msurprise__coal" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '<span class="msurprise__name">' + esc(t('nav.surprise')) + '</span>' +
        '<span class="msurprise__sub" aria-live="polite">' + esc(t('nav.surpriseSub')) + '</span>' +
        icon('arrowRight') +
      '</button>' +
      '<a class="menu-link madvent" href="' + V.url('advent') + '"' + curAttr(NAV_ADVENT, desc) + ' style="--i:' + (k++) + '">' +
        '<span class="madvent__art" aria-hidden="true"><i>1</i><i>2</i><i>3</i></span>' +
        '<span class="mshelf__text"><span class="mshelf__name">' + esc(t('nav.advent')) + ' <span class="nav-new">' + esc(t('nav.newBadge')) + '</span></span><span class="mshelf__sub">' + esc(t('nav.adventSub')) + '</span></span>' +
        icon('arrowRight') +
      '</a>' +
      '<div class="mpair mtrio mquad">' +
      '<a class="menu-link mgame mstudio" href="' + V.url('studio') + '"' + curAttr(NAV_STUDIO, desc) + ' style="--i:' + (k++) + '">' +
        '<span class="mstudio__art" aria-hidden="true">' + icon('spark') + '</span>' +
        '<span class="mshelf__text"><span class="mshelf__name">Bowl Studio <span class="nav-new">' + esc(t('nav.newBadge')) + '</span></span><span class="mshelf__sub">' + esc(t('nav.studioSub')) + '</span></span>' +
        icon('arrowRight') +
      '</a>' +
      '<a class="menu-link mgame mfmap" href="' + V.url('fmap') + '"' + curAttr(NAV_FMAP, desc) + ' style="--i:' + (k++) + '">' +
        '<span class="mfmap__art" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>' +
        '<span class="mshelf__text"><span class="mshelf__name">' + esc(t('nav.fmap')).replace('Geschmackskarte', 'Geschmacks&shy;karte') + ' <span class="nav-new">' + esc(t('nav.newBadge')) + '</span></span><span class="mshelf__sub">' + esc(t('nav.fmapSub')) + '</span></span>' +
        icon('arrowRight') +
      '</a>' +
      '<a class="menu-link mgame" href="' + navHref(NAV_GAME, desc) + '"' + curAttr(NAV_GAME, desc) + ' style="--i:' + (k++) + '">' +
        '<span class="mgame__art" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
        '<span class="mshelf__text"><span class="mshelf__name">Shisha Drop <span class="nav-new">' + esc(t('nav.newBadge')) + '</span></span><span class="mshelf__sub">' + esc(t('nav.gameSub')) + '</span></span>' +
        icon('arrowRight') +
      '</a>' +
      '<a class="menu-link mgame mbars" href="' + V.url('bars') + '"' + curAttr(NAV_BARS, desc) + ' style="--i:' + (k++) + '">' +
        '<span class="mbars__art" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '<span class="mshelf__text"><span class="mshelf__name">' + esc(t('nav.bars')) + '</span><span class="mshelf__sub">' + esc(t('nav.barsSub')) + '</span></span>' +
        icon('arrowRight') +
      '</a>' +
      '</div>' +
      '<button type="button" class="menu-link minstall" data-install data-install-btn hidden style="--i:' + (k++) + '">' +
        '<span class="minstall__icon" aria-hidden="true">' + icon('download') + '</span>' +
        '<span class="mshelf__text"><span class="mshelf__name">' + esc(t('pwa.install')) + '</span><span class="mshelf__sub">' + esc(t('pwa.installSub')) + '</span></span>' +
      '</button>' +
      '<div class="mlists">' + lists + '</div>'
    );
  }

  /**
   * Izbornik jezika. U headeru je padajući (details/summary, radi i bez JavaScripta),
   * u meniju su svi jezici kao kartice. Linkovi imaju klasu lang__opt (app.js pamti izbor).
   */
  function langOptions(desc) {
    var alt = desc.alternates || {};
    return MSP.LANGS.map(function (l) {
      var cur = l === MSP.lang;
      return '<li><a class="lang__opt langdd__opt" href="' + esc(alt[l] || V.urlFor(l, 'home')) + '" hreflang="' + l + '" lang="' + l + '" data-lang="' + l + '"' +
        (cur ? ' aria-current="true"' : '') + '>' +
        '<span class="langdd__code" aria-hidden="true">' + esc(MSP.LANG_SHORT[l] || l.toUpperCase()) + '</span>' +
        '<span class="langdd__txt"><b>' + esc(MSP.LANG_NAME[l] || l) + '</b><small>' + esc(MSP.LANG_SUB[l] || '') + '</small></span>' +
        '<span class="langdd__check" aria-hidden="true">' + icon('check') + '</span></a></li>';
    }).join('');
  }
  function langSwitch(desc, cls) {
    if (cls === 'lang--menu') {
      return '<div class="langgrid" role="group" aria-label="' + esc(t('a11y.langSwitch')) + '"><ul class="langgrid__list" role="list">' + langOptions(desc) + '</ul></div>';
    }
    return (
      '<details class="langdd ' + (cls || '') + '">' +
        '<summary class="langdd__btn" aria-label="' + esc(t('a11y.langSwitch') + ': ' + (MSP.LANG_NAME[MSP.lang] || MSP.lang)) + '">' +
          icon('globe', 'langdd__globe') + '<span class="langdd__cur">' + esc(MSP.LANG_SHORT[MSP.lang] || MSP.lang.toUpperCase()) + '</span>' + icon('chevronDown', 'langdd__chev') +
        '</summary>' +
        '<div class="langdd__panel">' +
          '<p class="langdd__title">' + icon('globe') + '<span>' + esc(t('a11y.langSwitch')) + '</span></p>' +
          '<ul class="langdd__list" role="list">' + langOptions(desc) + '</ul>' +
        '</div>' +
      '</details>'
    );
  }

  V.header = function (desc) {
    return (
      '<div class="container site-header__inner">' +
        logo() +
        '<nav class="site-nav" aria-label="' + esc(t('a11y.mainNav')) + '">' +
          '<ul class="site-nav__list" role="list">' + navLinks(desc, 'site-nav__link') + '</ul>' +
        '</nav>' +
        '<a class="search-btn" href="' + V.url('search') + '" data-gsearch aria-label="' + esc(t('search.open')) + '" title="' + esc(t('search.open')) + ' (Ctrl+K)">' + icon('search') + '</a>' +
        langSwitch(desc, 'lang--header') +
        '<button type="button" class="menu-btn" aria-expanded="false" aria-controls="menu-overlay" aria-label="' + esc(t('a11y.openMenu')) + '">' +
          '<span class="menu-btn__bars" aria-hidden="true"><span></span><span></span><span></span></span>' +
          '<span class="menu-btn__text" aria-hidden="true">' + esc(t('a11y.menu')) + '</span>' +
        '</button>' +
      '</div>'
    );
  };

  /** Mobilni meni preko cijelog ekrana (van headera, vidi app.js). */
  V.menu = function (desc) {
    var about = NAV.filter(function (n) { return n.page === 'about'; })[0];
    return (
      '<div class="menu-overlay" id="menu-overlay" role="dialog" aria-modal="true" aria-label="' + esc(t('a11y.mainNav')) + '" hidden>' +
        '<div class="menu-overlay__smoke" aria-hidden="true"><span></span><span></span><span></span></div>' +
        '<div class="menu-overlay__inner">' +
          '<div class="menu-overlay__top">' +
            logo('logo--menu') +
            langSwitch(desc, 'lang--mtop') +
            '<button type="button" class="menu-close" aria-label="' + esc(t('a11y.closeMenu')) + '">' + icon('close') + '</button>' +
          '</div>' +
          '<nav class="menu-overlay__nav" aria-label="' + esc(t('a11y.mainNav')) + '">' + menuBody(desc) + '</nav>' +
          '<div class="menu-overlay__foot">' +
            '<a class="menu-link mabout" href="' + navHref(about, desc) + '"' + curAttr(about, desc) + '>' + esc(t('nav.about')) + icon('arrowRight') + '</a>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  };

  /** Email razbijen na dijelove (zaštita od spam robota); app.js ga složi u mailto. */
  V.mailParts = function (email) {
    var at = email.split('@');
    return esc(at[0].split('').reverse().join('')) + '|' + esc(at[1].split('').reverse().join(''));
  };
  V.mailPlain = function (email) {
    var at = email.split('@');
    return at[0] + ' [at] ' + at[1].replace(/\./g, ' [dot] ');
  };

  V.footer = function (desc, cfg) {
    var year = desc.year || new Date().getFullYear();
    var email = (cfg && cfg.AUTHOR_EMAIL) || '';
    var name = (cfg && cfg.AUTHOR_NAME) || 'Graba';
    var links = ['flavors', 'brands', 'collections', 'compare', 'mixes', 'creators', 'top', 'shelf', 'session', 'journal', 'mixer', 'quiz', 'game', 'fmap', 'studio', 'advent', 'guide', 'tips', 'articles', 'history', 'glossary', 'gear', 'bars', 'loungeInfo', 'about'].map(function (p) {
      return '<li><a href="' + V.url(p) + '">' + esc(t('nav.' + (p === 'flavors' ? 'allFlavors' : p))) + '</a></li>';
    }).join('');
    return (
      '<div class="container site-footer__inner">' +
        '<div class="site-footer__brand">' +
          logo('logo--footer') +
          '<p class="site-footer__tagline">' + esc(t('footer.tagline')) + '</p>' +
          '<nav aria-label="' + esc(t('footer.navLabel')) + '"><ul class="site-footer__nav" role="list">' + links + '</ul></nav>' +
        '</div>' +
        '<div class="site-footer__warning" role="note">' +
          icon('alert', 'site-footer__warning-icon') +
          '<p><strong>' + esc(t('footer.warningLabel')) + ':</strong> ' + esc(t('footer.warning')) + '</p>' +
        '</div>' +
        '<p class="site-footer__legal">' + esc(t('footer.disclaimer')) + '</p>' +
        '<nav class="site-footer__legalnav" aria-label="' + esc(t('nav.legalNav')) + '"><ul role="list">' +
          ['privacy', 'terms', 'suggest'].map(function (p) { return '<li><a href="' + V.url(p) + '">' + esc(t('nav.' + p)) + '</a></li>'; }).join('') +
        '</ul></nav>' +
        '<p class="site-footer__meta">' +
          '<span>' + esc(t('footer.copyright', { year: year })) + '</span>' +
          '<span class="sig">' + esc(t('footer.madeBy')) + ' ' +
            '<a class="sig__name" href="' + V.url('about') + '#kontakt" data-m="' + (email ? V.mailParts(email) : '') + '">' +
              '<span class="sig__ember" aria-hidden="true"></span>' + esc(name) +
            '</a>' +
            (email ? '<noscript><span class="sig__plain"> (' + esc(V.mailPlain(email)) + ')</span></noscript>' : '') +
          '</span>' +
          '<span>' + esc(t('footer.adults')) + '</span>' +
        '</p>' +
      '</div>'
    );
  };

  V.breadcrumbs = function (items) {
    if (!items || items.length < 2) return '';
    return (
      '<nav class="crumbs container" aria-label="' + esc(t('a11y.breadcrumbs')) + '"><ol role="list">' +
        items.map(function (it, i) {
          var last = i === items.length - 1;
          return '<li>' + (last
            ? '<span aria-current="page">' + esc(it.name) + '</span>'
            : '<a href="' + esc(it.url) + '">' + esc(it.name) + '</a><span class="crumbs__sep" aria-hidden="true">›</span>') + '</li>';
        }).join('') +
      '</ol></nav>'
    );
  };

  V.ageGate = function () {
    return (
      '<div class="age-gate__panel" role="dialog" aria-modal="true" aria-labelledby="age-title" aria-describedby="age-text">' +
        '<span class="age-gate__coal" aria-hidden="true">' + MSP.coal() + '</span>' +
        '<span class="logo logo--gate" role="img" aria-label="MyShishapedia">' +
          '<span class="logo__my" aria-hidden="true">my</span><span class="logo__shisha" aria-hidden="true">shisha</span><span class="logo__pedia" aria-hidden="true">pedia</span>' +
        '</span>' +
        '<div class="age-gate__ask" id="age-ask">' +
          '<p class="eyebrow"><span class="eyebrow__dot" aria-hidden="true"></span>' + esc(t('ageGate.eyebrow')) + '</p>' +
          '<h2 class="age-gate__title" id="age-title">' + esc(t('ageGate.question')) + '</h2>' +
          '<p class="age-gate__text" id="age-text">' + esc(t('ageGate.text')) + '</p>' +
          '<div class="age-gate__actions">' +
            '<button type="button" class="btn btn--primary" data-age="yes">' + esc(t('ageGate.yes')) + '</button>' +
            '<button type="button" class="btn btn--ghost" data-age="no">' + esc(t('ageGate.no')) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="age-gate__denied" id="age-denied" hidden>' +
          '<h2 class="age-gate__title" id="age-denied-title" tabindex="-1">' + esc(t('ageGate.deniedTitle')) + '</h2>' +
          '<p class="age-gate__text">' + esc(t('ageGate.deniedText')) + '</p>' +
          '<div class="age-gate__actions"><button type="button" class="btn btn--ghost" data-age="back">' + esc(t('ageGate.back')) + '</button></div>' +
        '</div>' +
      '</div>'
    );
  };

  /* ------------------------------------------------------------------ */
  /* Zajednički dijelovi stranica                                        */
  /* ------------------------------------------------------------------ */

  function sectionHead(num, title, intro, id, tag) {
    var h = tag || 'h2';
    return (
      '<header class="fsec__head" data-reveal>' +
        '<span class="fsec__num" aria-hidden="true">' + num + '</span>' +
        '<' + h + ' class="fsec__title" id="' + id + '">' + esc(title) + '</' + h + '>' +
        (intro ? '<p class="fsec__intro">' + esc(intro) + '</p>' : '') +
      '</header>'
    );
  }
  V.sectionHead = sectionHead;

  function pageHero(o) {
    return (
      '<section class="phero" aria-labelledby="' + o.id + '">' +
        (o.crumbs || '') +
        '<div class="container phero__inner">' +
          '<div class="phero__copy">' +
            '<p class="eyebrow anim-in" style="--i:0"><span class="eyebrow__dot" aria-hidden="true"></span>' + esc(o.eyebrow) + '</p>' +
            '<h1 class="phero__title anim-in" style="--i:1" id="' + o.id + '" tabindex="-1">' + esc(o.title) + '</h1>' +
            (o.lead ? '<p class="phero__lead anim-in" style="--i:2">' + esc(o.lead) + '</p>' : '') +
          '</div>' +
          '<span class="phero__coal" aria-hidden="true">' + MSP.coal() + '</span>' +
        '</div>' +
      '</section>'
    );
  }

  function coalRating(value, label) {
    var html = '';
    for (var i = 0; i < 5; i++) html += '<span class="rc' + (i < value ? ' is-on' : '') + '" style="--k:' + i + '">' + MSP.coal() + '</span>';
    return (
      '<div class="rating">' +
        '<span class="rating__label">' + esc(label) + '</span>' +
        '<span class="rating__coals" aria-hidden="true">' + html + '</span>' +
        '<span class="sr-only">' + esc(t('a11y.outOf', { value: value, max: 5 })) + '</span>' +
      '</div>'
    );
  }

  /** Tekst sa [[id|oznaka]] linkovima na rječnik (ostatak se escapuje). */
  function linkTerms(text) {
    var out = '';
    var re = /\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g;
    var last = 0;
    var m;
    while ((m = re.exec(text))) {
      out += esc(text.slice(last, m.index));
      out += '<a class="term-link" href="' + V.termUrl(m[1]) + '">' + esc(m[2]) + '</a>';
      last = re.lastIndex;
    }
    return out + esc(text.slice(last));
  }
  V.linkTerms = linkTerms;

  function exploreArt(kind) { return MSP.exploreArt(kind); }

  // za js/views-more.js
  V.pageHero = pageHero;
  V.coalRating = coalRating;
  V.moodLayer = moodLayer;
  V.frostEdges = frostEdges;
  V.allIngredients = allIngredients;
  V.floaters = function (ings, slots) { return floaters(ings, slots || FLAVOR_SLOTS); };
  V.searchForm = function (id, labelKey, placeholderKey) { return searchForm(id, labelKey, placeholderKey); };

  /* ------------------------------------------------------------------ */
  /* Početna                                                             */
  /* ------------------------------------------------------------------ */

  function tagCounts() {
    var counts = {};
    V.flavors().forEach(function (f) { (f.tags || []).forEach(function (tag) { counts[tag] = (counts[tag] || 0) + 1; }); });
    return Object.keys(counts).sort(function (a, b) {
      return counts[b] - counts[a] || MSP.tagLabel(a).localeCompare(MSP.tagLabel(b), MSP.lang);
    });
  }

  V.filters = function (active) {
    var btn = function (tag, label) {
      var on = (active || null) === tag;
      return '<button type="button" class="chip' + (on ? ' is-active' : '') + '" data-tag="' + esc(tag || '') + '" aria-pressed="' + on + '">' + esc(label) + '</button>';
    };
    return btn(null, t('home.filterAll')) + tagCounts().map(function (tag) { return btn(tag, MSP.tagLabel(tag)); }).join('');
  };

  /** Nove animirane sličice za kartice "Više od okusa" (mobitel). */
  function exploreFx(kind) {
    var ill = function (n, c) { return MSP.illustrate(n, { color: c }); };
    if (kind === 'mixer') {
      return '<span class="xfx xfx--mix" aria-hidden="true"><span class="xfx__b xfx__b--1">' + ill('lubenica', '#e9364f') + '</span>' +
        '<span class="xfx__b xfx__b--2">' + ill('menta', '#3fc08a') + '</span><span class="xfx__spark"></span></span>';
    }
    if (kind === 'quiz') {
      return '<span class="xfx xfx--quiz" aria-hidden="true"><span class="xfx__q">?</span>' +
        ['jagoda', 'limun', 'kristal'].map(function (n, i) { return '<span class="xfx__o xfx__o--' + i + '">' + ill(n, ['#ff3b5c', '#f5d842', '#9fdcff'][i]) + '<i></i></span>'; }).join('') + '</span>';
    }
    return '<span class="xfx xfx--guide" aria-hidden="true"><span class="xfx__line"><i></i></span>' +
      [1, 2, 3].map(function (n) { return '<span class="xfx__s xfx__s--' + n + '">' + n + '</span>'; }).join('') +
      '<span class="xfx__bowl">' + MSP.hookahBowl() + '</span></span>';
  }

  function explore() {
    var items = [
      { page: 'mixer', kind: 'mixer', title: 'explore.mixerTitle', text: 'explore.mixerText' },
      { page: 'quiz', kind: 'quiz', title: 'explore.quizTitle', text: 'explore.quizText' },
      { page: 'guide', kind: 'guide', title: 'explore.guideTitle', text: 'explore.guideText' }
    ];
    return (
      '<section class="explore" aria-labelledby="explore-title">' +
        '<div class="container">' +
          '<header class="explore__head" data-reveal>' +
            '<p class="eyebrow"><span class="eyebrow__dot" aria-hidden="true"></span>' + esc(t('explore.eyebrow')) + '</p>' +
            '<h2 class="catalog__title" id="explore-title">' + esc(t('explore.title')) + '</h2>' +
          '</header>' +
          '<ul class="explore__grid" role="list">' +
            items.map(function (it, i) {
              return (
                '<li data-reveal style="--i:' + i + '">' +
                  '<a class="xcard xcard--' + it.kind + '" href="' + V.url(it.page) + '">' +
                    '<span class="xcard__art" aria-hidden="true">' + exploreArt(it.kind) + '</span>' + exploreFx(it.kind) +
                    '<span class="xcard__body"><span class="xcard__title">' + esc(t(it.title)) + '</span><span class="xcard__text">' + esc(t(it.text)) + '</span></span>' +
                    '<span class="xcard__cta" aria-hidden="true">' + esc(t('explore.cta')) + icon('arrowRight') + '</span>' +
                  '</a>' +
                '</li>'
              );
            }).join('') +
            // Evolucija nargile: široka kartica ispod (stara nargila, ukrašena, moderna)
            '<li class="explore__wide" data-reveal style="--i:3">' +
              '<a class="xcard xcard--history" href="' + V.url('history') + '">' +
                '<span class="xcard__body"><span class="xcard__kick">' + esc(t('explore.historyKick')) + '</span>' +
                  '<span class="xcard__title">' + esc(t('explore.historyTitle')) + '</span><span class="xcard__text">' + esc(t('explore.historyText')) + '</span>' +
                  '<span class="xcard__cta" aria-hidden="true">' + esc(t('explore.historyCta')) + icon('arrowRight') + '</span></span>' +
                '<span class="xcard__evo" aria-hidden="true">' +
                  ['trska', 'ukrasna', 'crna'].map(function (n) { return '<img src="/history/' + n + '-s.webp" alt="" loading="lazy" decoding="async">'; }).join('') +
                  '<span class="xcard__years"><b>1560</b>' + icon('arrowRight') + '<b>2026</b></span>' +
                '</span>' +
              '</a>' +
            '</li>' +
          '</ul>' +
        '</div>' +
      '</section>'
    );
  }

  function searchForm(id, labelKey, placeholderKey) {
    return (
      '<form class="search anim-in" style="--i:5" role="search" id="' + id + '-form" action="' + V.url('home') + '">' +
        '<label class="sr-only" for="' + id + '">' + esc(t(labelKey)) + '</label>' +
        '<span class="search__icon" aria-hidden="true">' + icon('search') + '</span>' +
        '<input class="search__input" id="' + id + '" name="q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="' + esc(t(placeholderKey)) + '">' +
        '<button type="button" class="search__clear" id="' + id + '-clear" aria-label="' + esc(t('home.searchClear')) + '" hidden>' + icon('close') + '</button>' +
        '<kbd class="search__kbd" title="' + esc(t('home.searchHint', { key: '/' })) + '" aria-hidden="true">/</kbd>' +
        '<button type="submit" class="search__go" aria-label="' + esc(t('home.searchGo')) + '">' + icon('search') + '</button>' +
        // koliko okusa nađe dok se kuca; Enter ili dugme vode na stranicu svih okusa sa tom pretragom
        '<span class="search__live" id="' + id + '-live" aria-live="polite"></span>' +
      '</form>'
    );
  }

  // Na početnoj se ne prikazuju svi okusi, nego izbor (po jedan od svakog brenda) i dugme "Prikaži sve".
  // Koliko se vidi: 9 na desktopu, 6 na tabletu, 4 na mobitelu (ostalo sakrije CSS).
  V.HOME_PICKS = 9;

  /** Izbor okusa za početnu: prvi okus svakog brenda (redom iz data/flavors.js), pa ostali do HOME_PICKS. */
  V.homePicks = function () {
    var seen = {};
    var picks = [];
    var all = V.flavors();
    all.forEach(function (f) {
      if (picks.length < V.HOME_PICKS && !seen[f.brandId]) { seen[f.brandId] = 1; picks.push(f); }
    });
    all.forEach(function (f) { if (picks.length < V.HOME_PICKS && picks.indexOf(f) === -1) picks.push(f); });
    return picks;
  };

  function catalog(headingId) {
    var total = V.flavors().length;
    return (
      '<section class="catalog" aria-labelledby="' + headingId + '" id="svi-okusi">' +
        '<div class="container">' +
          '<div class="catalog__head">' +
            '<h2 class="catalog__title" id="' + headingId + '">' + esc(t('home.catalogTitle')) + '</h2>' +
            '<p class="catalog__count" id="catalog-count" aria-live="polite">' + esc(MSP.plural('home.count', total)) + '</p>' +
          '</div>' +
          '<form class="search search--small catalog__search" role="search" id="catalog-q-form" action="' + V.url('flavors') + '">' +
            '<label class="sr-only" for="catalog-q">' + esc(t('home.catalogSearchLabel')) + '</label>' +
            '<span class="search__icon" aria-hidden="true">' + icon('search') + '</span>' +
            '<input class="search__input" id="catalog-q" name="q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="' + esc(t('home.searchPlaceholder')) + '">' +
          '</form>' +
          '<div class="filters" role="group" aria-label="' + esc(t('home.filtersLabel')) + '" id="filters">' + V.filters(null) + '</div>' +
          '<ul class="grid" id="flavor-grid" role="list">' + V.gridItems(V.homePicks(), { reveal: true }) + '</ul>' +
          '<p class="catalog__more"><a class="btn btn--primary" id="catalog-more" href="' + V.url('flavors') + '">' +
            '<span id="catalog-more-text">' + esc(t('home.showAll', { n: total })) + '</span>' + icon('arrowRight') + '</a></p>' +
          '<div class="empty" id="catalog-empty" hidden>' +
            '<p class="empty__title">' + esc(t('home.emptyTitle')) + '</p>' +
            '<p class="empty__text">' + esc(t('home.emptyText')) + '</p>' +
            '<button type="button" class="btn btn--ghost" id="empty-reset">' + esc(t('home.emptyReset')) + '</button>' +
          '</div>' +
        '</div>' +
      '</section>'
    );
  }

  /** Okusi koji se smjenjuju u nargili na početnoj (po jedan od svakog brenda), od današnjeg nadalje. */
  V.heroCycle = function (date) {
    var picks = V.homePicks().filter(function (f) { return (f.ingredients || []).length; });
    var d = date || new Date();
    var start = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % picks.length;
    return picks.slice(start).concat(picks.slice(0, start));
  };

  /** Boje pozadine i vode za okus u nargili na početnoj. */
  V.heroAura = function (f) {
    var th = V.themeFor(f);
    var pal = f.palette || {};
    return '--aura-a:' + (pal.primary || th.primary) + ';--aura-b:' + (pal.secondary || th.secondary) + ';--hk-water:' + th.hk.water;
  };

  function nowChip(f) {
    return '<p class="hero-now anim-in" style="--i:6"><span class="hero-now__label">' + esc(t('home.nowLabel')) + '</span> ' +
      '<a class="hero-now__link" id="hero-now" href="' + V.flavorUrl(f) + '"><span class="hero-now__dot" aria-hidden="true"></span>' +
      '<span class="hero-now__name">' + esc(f.brand + ' ' + f.name) + '</span>' + icon('arrowRight') + '</a></p>';
  }

  /** Kartica za igru Shisha Drop na početnoj (crtež je CSS, bez skripti igre). */
  function gamePromo() {
    return (
      '<section class="gpromo" aria-labelledby="gpromo-title"><div class="container">' +
        '<a class="gpromo__card" href="' + V.url('game') + '" data-reveal>' +
          '<span class="gpromo__art" aria-hidden="true"><span class="gpromo__vase">' +
            '<i class="gp gp--1"></i><i class="gp gp--2"></i><i class="gp gp--3"></i><i class="gp gp--4"></i><i class="gp gp--5"></i><i class="gp gp--6"></i><i class="gp gp--drop"></i>' +
          '</span></span>' +
          '<span class="gpromo__body">' +
            '<span class="eyebrow"><span class="eyebrow__dot" aria-hidden="true"></span>' + esc(t('explore.gameEyebrow')) + ' <span class="nav-new">' + esc(t('nav.newBadge')) + '</span></span>' +
            '<span class="gpromo__title" id="gpromo-title">Shisha Drop</span>' +
            '<span class="gpromo__text">' + esc(t('explore.gameText')) + '</span>' +
            '<span class="btn btn--primary gpromo__cta">' + esc(t('explore.gameCta')) + icon('arrowRight') + '</span>' +
          '</span>' +
          '<span class="gpromo__go" aria-hidden="true">' + icon('arrowRight') + '</span>' +
        '</a>' +
      '</div></section>'
    );
  }

  /** Brendovi po broju okusa (za krug u hero dijelu i rang listu na početnoj). */
  V.brandStats = function () {
    var m = {};
    V.flavors().forEach(function (f) { var b = V.brandOf(f); if (!b) return; (m[b.slug] = m[b.slug] || { b: b, n: 0 }).n++; });
    return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.n - a.n || a.b.name.localeCompare(b.b.name); });
  };

  /** Krug "313 okusa" s tekstom u krug (vidi se na mobitelu). */
  /** Logo brenda (ako je dodat u podatke kao b.logo) ili monogram u boji brenda. */
  function brandMark(b) {
    var pal = b.palette || {};
    var c1 = pal.primary || '#f2a33c', c2 = pal.secondary || pal.primary || '#d9643f';
    if (b.logo) return '<span class="hxb-mark hxb-mark--img" style="--b1:' + c1 + ';--b2:' + c2 + '" aria-hidden="true"><img src="' + esc(b.logo) + '" alt="" loading="lazy" decoding="async"></span>';
    var ch = String(b.name).replace(/[^A-Za-z0-9]/g, '').slice(0, /^\d/.test(b.name) ? 3 : 1).toUpperCase();
    return '<span class="hxb-mark" style="--b1:' + c1 + ';--b2:' + c2 + '" aria-hidden="true">' + esc(ch) + '</span>';
  }

  /** Brendovi: udio u bazi (traka u bojama brendova) i vodoravna traka kartica s logom. */
  function homeBrands() {
    var list = V.brandStats();
    if (list.length < 4) return '';
    var total = V.flavors().length;
    var top = list.slice(0, 6), restN = total - top.reduce(function (s, x) { return s + x.n; }, 0);
    var col = function (x) { return (x.b.palette || {}).primary || '#f2a33c'; };
    var bar = top.map(function (x, i) { return '<i style="--w:' + (x.n / total * 100).toFixed(2) + '%;--c:' + col(x) + ';--i:' + i + '" title="' + esc(x.b.name) + '"></i>'; }).join('') +
      (restN > 0 ? '<i class="is-rest" style="--w:' + (restN / total * 100).toFixed(2) + '%;--i:6"></i>' : '');
    var legend = top.slice(0, 3).map(function (x) { return '<span><i style="--c:' + col(x) + '"></i>' + esc(x.b.name) + ' <b>' + Math.round(x.n / total * 100) + '%</b></span>'; }).join('');
    var cards = list.slice(0, 10).map(function (x, i) {
      return '<a class="hxb-card" href="' + V.brandUrl(x.b) + '" style="--b1:' + col(x) + '">' +
        '<span class="hxb-card__rank">' + (i + 1) + '</span>' +
        '<span class="hxb-card__plate">' + brandMark(x.b) + '</span>' +
        '<b class="hxb-card__name">' + esc(x.b.name) + '</b>' +
        '<span class="hxb-card__land">' + esc(L(x.b.country) || '') + '</span>' +
        '<span class="hxb-card__foot"><span class="hxb-card__n">' + esc(MSP.plural('brands.flavorsCount', x.n)) + '</span>' + icon('arrowRight') + '</span></a>';
    }).join('');
    return '<section class="hxbrands" aria-labelledby="hxbrands-title"><div class="container">' +
      '<header class="explore__head"><p class="eyebrow"><span class="eyebrow__dot" aria-hidden="true"></span>' + esc(t('home.brandsEyebrow')) + '</p>' +
      '<h2 class="catalog__title" id="hxbrands-title">' + esc(MSP.plural('home.brandsTitle', list.length)) + '</h2>' +
      '<a class="btn btn--ghost hxb-all" href="' + V.url('brands') + '">' + esc(t('home.allBrands')) + icon('arrowRight') + '</a></header>' +
      '<div class="hxb-share"><div class="hxb-bar" aria-hidden="true">' + bar + '</div><p class="hxb-legend">' + legend + '</p></div>' +
      '<div class="hxb-rail">' + cards + '</div>' +
    '</div></section>';
  }

  /** Igra i mapa okusa kao dvije kartice jedna pored druge (mobitel; desktop ima stare velike kartice). */
  function homeDuo() {
    var fruits = [['jagoda', '#ff3b5c', 18, 62, 34, -14], ['narandza', '#ff9a2e', 52, 66, 36, 8], ['limeta', '#9ad14b', 34, 44, 28, 0], ['lubenica', '#e9364f', 62, 40, 30, 16], ['grozdje', '#8a5cc0', 40, 6, 26, 12]];
    var fr = fruits.map(function (f) { return '<span class="hxd-fruit" style="--x:' + f[2] + '%;--y:' + f[3] + '%;--s:' + f[4] + '%;--r:' + f[5] + 'deg">' + MSP.illustrate(f[0], { color: f[1] }) + '</span>'; }).join('');
    var stars = [[14, 30, '#ff6a4a'], [30, 58, '#f0b36a'], [50, 20, '#9fdcff'], [66, 44, '#d9ec5c'], [80, 70, '#c7a6ff'], [42, 78, '#ff7fae'], [86, 24, '#9fdcff'], [22, 82, '#c9824e'], [60, 64, '#ff6a4a'], [8, 56, '#f0b36a']]
      .map(function (d, i) { return '<i style="--x:' + d[0] + '%;--y:' + d[1] + '%;--c:' + d[2] + ';--i:' + i + '"></i>'; }).join('');
    var card = function (cls, href, art, eyebrow, title, text) {
      return '<a class="hxd ' + cls + '" href="' + href + '"><span class="hxd__art" aria-hidden="true">' + art + '</span>' +
        '<span class="hxd__body"><span class="hxd__k">' + esc(eyebrow) + ' <span class="nav-new">' + esc(t('nav.newBadge')) + '</span></span>' +
        '<span class="hxd__t">' + esc(title) + '</span><span class="hxd__x">' + esc(text) + '</span></span>' +
        '<span class="hxd__go" aria-hidden="true">' + icon('arrowRight') + '</span></a>';
    };
    var fm = V.fmapTx ? V.fmapTx() : null;
    return '<section class="hxduo"><div class="container hxduo__grid">' +
      card('hxd--game', V.url('game'), '<span class="hxd-vase"><span class="hxd-water"></span>' + fr + '</span>', t('explore.gameEyebrow'), 'Shisha Drop', t('explore.gameText')) +
      (fm ? card('hxd--map', V.url('fmap'), '<span class="hxd-sky"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50 20Q58 32 66 44M50 20Q38 30 30 58M66 44Q74 56 80 70M30 58Q36 70 42 78"/></svg>' + stars + '</span>',
        fm.promoEyebrow, fm.promoTitle, String(fm.promoText).replace('{n}', V.flavors().length)) : '') +
    '</div></section>';
  }

  /** Znak MyShishapedije (tri pramena dima) kao SVG; id mora biti jedinstven na stranici. */
  function hx2Mark(id) {
    var P = ['M22 50c-6-8 6-12 0-20s4-13 4-13', 'M34 52c-6-9 7-13 1-22s4-15 4-15', 'M45 48c-5-7 5-10 0-17s3-11 3-11'];
    return '<svg class="hx2-mark" viewBox="12 10 42 46" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="' + id + '-g" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffcf7a"/><stop offset=".45" stop-color="#f2a33c"/><stop offset="1" stop-color="#f6c67a" stop-opacity=".25"/></linearGradient></defs>' +
      '<g fill="none" stroke-linecap="round" stroke="url(#' + id + '-g)">' +
      P.map(function (d, i) { return '<path class="hx2-w hx2-w--' + (i + 1) + '" d="' + d + '"/>'; }).join('') + '</g></svg>';
  }
  /** Scena iza nargile na početnoj: krug sa tri užarena uglja koji kruže, iskre i veliki znak. */
  function hx2Scene() {
    var c = 200, r = 182, coals = '', sparks = '';
    [0, 120, 240].forEach(function (deg) {
      var a = (deg - 90) * Math.PI / 180, x = c + r * Math.cos(a), y = c + r * Math.sin(a);
      var a1 = (deg - 90 - 34) * Math.PI / 180, x1 = c + r * Math.cos(a1), y1 = c + r * Math.sin(a1);
      coals += '<path class="hx2-tail" d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'A' + r + ' ' + r + ' 0 0 1 ' + x.toFixed(1) + ' ' + y.toFixed(1) + '"/>' +
        '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + deg + ')"><rect class="hx2-coal" x="-9" y="-7" width="18" height="14" rx="3.5"/><rect class="hx2-coal__hot" x="-5.5" y="-3.5" width="11" height="7" rx="2"/></g>';
    });
    for (var i = 0; i < 18; i++) {
      var aa = (i * 137.5) * Math.PI / 180, rr = r + ((i * 53) % 30 - 15);
      sparks += '<circle class="hx2-spark" style="--d:' + ((i * 0.37) % 3).toFixed(2) + 's" cx="' + (c + rr * Math.cos(aa)).toFixed(1) + '" cy="' + (c + rr * Math.sin(aa)).toFixed(1) + '" r="' + (0.9 + (i % 3) * 0.5).toFixed(1) + '"/>';
    }
    // krug i iskre su mirni (sjena se iscrta jednom); ugljevi se okreću kao cijeli sloj (GPU), bez ponovnog crtanja
    return '<div class="hx2-scene" aria-hidden="true">' +
      '<svg class="hx2-ring" viewBox="0 0 400 400" focusable="false">' +
        '<circle class="hx2-ring__halo" cx="200" cy="200" r="' + r + '"/><circle class="hx2-ring__line" cx="200" cy="200" r="' + r + '"/>' +
      '</svg>' +
      '<svg class="hx2-sparks" viewBox="0 0 400 400" focusable="false">' + sparks + '</svg>' +
      '<div class="hx2-orbit"><div class="hx2-orbit__boost"><svg class="hx2-coals" viewBox="0 0 400 400" focusable="false">' + coals + '</svg></div></div>' +
      hx2Mark('hx2-big') + '</div>';
  }
  // Pozadina vrha početne: dim, zvijezde i vinjeta.
  // dim: šum se iscrta jednom kao slika (img), a pomjera se samo gotova slika. SVG filter koji se
  // pomjera u svakom kadru je na iPhoneu (Safari ga crta procesorom) kočio cijelu stranicu.
  var HX2_SMOKE_A = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='560' height='1040' viewBox='0 0 560 1040'><filter id='f' x='0' y='0' width='100%25' height='100%25'><feTurbulence type='fractalNoise' baseFrequency='.005 .01' numOctaves='4' seed='11'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 .62  0 0 0 0 .3  0 0 0 2.4 -.9'/></filter><rect width='560' height='1040' filter='url(%23f)'/></svg>";
  var HX2_SMOKE_B = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='560' height='1040' viewBox='0 0 560 1040'><filter id='f' x='0' y='0' width='100%25' height='100%25'><feTurbulence type='fractalNoise' baseFrequency='.009 .016' numOctaves='3' seed='14'/><feColorMatrix values='0 0 0 0 .62  0 0 0 0 .38  0 0 0 0 .9  0 0 0 2.2 -.95'/></filter><rect width='560' height='1040' filter='url(%23f)'/></svg>";
  function hx2Bg() {
    var stars = '';
    for (var i = 0; i < 24; i++) {
      var x = (i * 61.8) % 100, y = (i * 37.3) % 48, z = 0.8 + (i % 4) * 0.45;
      stars += '<i style="left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%;width:' + z + 'px;height:' + z + 'px;--d:' + ((i * 0.53) % 4).toFixed(2) + 's"></i>';
    }
    return '<div class="hx2-bg" aria-hidden="true">' +
      '<div class="hx2-smoke"><img class="hx2-smoke__a" src="' + HX2_SMOKE_A + '" alt="" decoding="async"><img class="hx2-smoke__b" src="' + HX2_SMOKE_B + '" alt="" decoding="async"></div>' +
      '<div class="hx2-stars">' + stars + '</div><div class="hx2-vig"></div></div>';
  }
  function pageHome() {
    var th = V.themeFor(null);
    var now = V.heroCycle()[0];
    return (
      '<section class="hero hero--home" aria-labelledby="home-title" style="' + V.heroAura(now) + '">' +
        '<div class="hero-aura" aria-hidden="true"><span></span><span></span><span></span></div>' + hx2Bg() +
        '<div class="container hero__inner">' +
          '<div class="hero__copy">' +
            '<p class="eyebrow hx2-eb anim-in" style="--i:0">' + hx2Mark('hx2-eb') + esc(t('home.eyebrow')) + '</p>' +
            '<div class="hero__head">' +
            '<h1 class="hero__title" id="home-title" tabindex="-1">' +
              '<span class="line"><span class="line__in" style="--i:1">' + esc(t('home.titleA')) + '</span></span> ' +
              '<span class="line"><span class="line__in" style="--i:2"><em>' + esc(t('home.titleEm')) + '</em></span></span> ' +
              '<span class="line"><span class="line__in" style="--i:3">' + esc(t('home.titleB')) + '</span></span>' +
            '</h1>' +
            '</div>' +
            '<p class="hero__lead anim-in" style="--i:4">' + esc(t('home.lead')) + '</p>' +
            searchForm('search-input', 'home.searchLabel', 'home.searchPlaceholder') +
            nowChip(now) +
          '</div>' +
          // tri pramena dima i kvačica dole desno (smoke-cue): ima još ispod (nestane čim se skroluje)
          '<button type="button" class="smoke-cue" id="smoke-cue" aria-label="' + esc(t('home.scrollCue')) + '"><svg viewBox="0 0 32 48" aria-hidden="true"><path class="smoke-cue__b" d="M8 3c-4 5 3 8 0 13s3 8 3 8"/><path class="smoke-cue__b" d="M16 1c-5 6 4 9 0 15s3 10 3 10"/><path class="smoke-cue__b" d="M24 4c-4 5 3 7 0 12s2 7 2 7"/><path class="smoke-cue__w smoke-cue__w--1" pathLength="40" d="M8 3c-4 5 3 8 0 13s3 8 3 8"/><path class="smoke-cue__w smoke-cue__w--2" pathLength="40" d="M16 1c-5 6 4 9 0 15s3 10 3 10"/><path class="smoke-cue__w smoke-cue__w--3" pathLength="40" d="M24 4c-4 5 3 7 0 12s2 7 2 7"/><path class="smoke-cue__v" d="M10 36l6 6 6-6"/></svg></button>' +
          '<div class="hero__stage">' + V.hookahStage(Object.assign({}, th, { hk: Object.assign({}, th.hk, { water: V.themeFor(now).hk.water }) })).replace('<div class="hookah" data-hookah>', hx2Scene() + '<div class="hookah" data-hookah>') + '</div>' +
        '</div>' +
      '</section>' +
      (V.adventPromo ? V.adventPromo() : '') +
      V.recentStrip() +
      V.recoSection() +
      V.fotdSection(V.fotdPick(new Date())) +
      homeDuo() +
      gamePromo() +
      (V.fmapPromo ? V.fmapPromo() : '') +
      V.homeCollections() +
      (V.ingredientIndexSection ? V.ingredientIndexSection() : '') +
      catalog('catalog-title') +
      homeBrands() +
      V.homeMixes() +
      explore() +
      V.faqSection(HOME_FAQ, 'home-faq')
    );
  }

  /* Kratka pitanja o nargili na početnoj (odgovor je u HTML-u, vidi ga i pretraživač). */
  var HOME_FAQ = [
    {
      q: { bs: 'Šta je nargila?', en: 'What is a hookah?' },
      a: { bs: 'Nargila (šiša, hookah) je vodena lula. Duhan sa okusom grije se ugljem u posudi na vrhu, a dim prolazi kroz vodu u vazi prije nego što ga udahneš kroz crijevo.',
        en: 'A hookah (also called shisha or nargile) is a water pipe. Flavored tobacco is heated by charcoal in the bowl on top, and the smoke passes through the water in the base before you inhale it through the hose.' }
    },
    {
      q: { bs: 'Koji su najpopularniji okusi za nargilu?', en: 'What are the most popular hookah flavors?' },
      a: { bs: 'Klasici su dvostruka jabuka, menta, grožđe sa mentom, limun sa mentom, lubenica sa mentom i borovnica. Od novijih su omiljeni ledeni voćni i bombon okusi. Sve okuse, sa sastojcima i profilom, nađeš u listi okusa.',
        en: 'The classics are double apple, mint, grape mint, lemon mint, watermelon mint and blueberry. Among newer flavors, icy fruit and candy blends are a favorite. You will find every flavor, with its ingredients and profile, in the flavors list.' },
      links: ['al-fakher-double-apple', 'al-fakher-mint', 'al-fakher-grape-mint', 'al-fakher-lemon-mint', 'al-fakher-watermelon-mint', 'al-fakher-gum-mint', 'nakhla-double-apple', 'adalya-ice-bonbon', 'adalya-love-66', 'musthave-pinkman']
    },
    {
      q: { bs: 'Kako pripremiti nargilu?', en: 'How do you set up a hookah?' },
      a: { bs: 'Ukratko: sipaj vodu u vazu, sastavi nargilu, rahlo napuni posudu duhanom, prekrij je folijom ili stavi HMD, upali ugljeve i stavi ih na posudu, pa sačekaj nekoliko minuta da se zagrije. Svaki korak je detaljno objašnjen u vodiču.',
        en: 'In short: fill the base with water, put the hookah together, pack the bowl loosely, cover it with foil or an HMD, light the coals and place them on top, then wait a few minutes for it to heat up. Every step is explained in detail in the guide.' }
    },
    {
      q: { bs: 'Da li je nargila manje štetna od cigareta?', en: 'Is a hookah less harmful than cigarettes?' },
      a: { bs: 'Nije. Dim nargile sadrži nikotin, ugljen-monoksid i katran, a voda ih ne filtrira. Sesija traje dugo, pa se udahne i mnogo više dima nego kod jedne cigarete.',
        en: 'No. Hookah smoke contains nicotine, carbon monoxide and tar, and the water does not filter them out. A session lasts a long time, so you inhale far more smoke than from a single cigarette.' }
    }
  ];

  /* ------------------------------------------------------------------ */
  /* Stranica okusa                                                      */
  /* ------------------------------------------------------------------ */

  function ingredientsList(f, th) {
    var c = C();
    return (f.ingredients || []).map(function (ing, i) {
      var v = clamp(ing.intensity, 0, 10);
      var segColor = c.contrast(ing.color, th.surface) >= 2.4 ? ing.color : c.mix(th.text, ing.color, 0.22);
      var segs = '';
      for (var k = 0; k < 10; k++) segs += '<span class="seg' + (k < v ? ' is-on' : '') + '" style="--k:' + k + '"></span>';
      var name = L(ing.name);
      return (
        '<li class="ing" data-reveal style="--i:' + i + ';--ing:' + ing.color + ';--ing-ink:' + segColor + '">' +
          '<div class="ing__art"><div class="ing__bob">' + MSP.illustrate(ing.illustration, { color: ing.color, label: t('a11y.ingredientIllustration', { name: name }) }) + '</div></div>' +
          '<div class="ing__body">' +
            '<h3 class="ing__name">' + esc(name) + '</h3>' +
            '<p class="ing__meter">' +
              '<span class="ing__label">' + esc(t('flavor.intensity')) + '</span>' +
              '<span class="ing__value" aria-hidden="true"><b>' + v + '</b>/10</span>' +
              '<span class="sr-only">' + esc(t('a11y.outOf', { value: v, max: 10 })) + '</span>' +
            '</p>' +
            '<div class="segs" aria-hidden="true">' + segs + '</div>' +
          '</div>' +
        '</li>'
      );
    }).join('');
  }

  /** "Još okusa sa: Lubenica, Menta" ispod sastojaka (linkovi na stranice po sastojku). */
  function ingredientLinks(f) {
    var pages = V.ingredientPagesFor ? V.ingredientPagesFor(f) : [];
    if (!pages.length) return '';
    return '<p class="ing-more"><span>' + esc(V.ingredientText('moreWith')) + '</span> ' + pages.map(function (p) {
      return '<a class="chip" href="' + V.ingredientUrl(p) + '">' + esc(L(p.h1)) + '</a>';
    }).join('') + '</p>';
  }

  function radar(f) {
    var cx = 200, cy = 150, R = 100, keys = V.PROFILE_KEYS, n = keys.length;
    function pt(i, r) { var a = -Math.PI / 2 + (i / n) * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }
    function fmt(p) { return p.map(function (v) { return v.toFixed(1); }).join(','); }
    var rings = [0.25, 0.5, 0.75, 1].map(function (k) {
      return '<polygon points="' + keys.map(function (_, i) { return fmt(pt(i, R * k)); }).join(' ') + '" class="radar__ring"/>';
    }).join('');
    var axes = keys.map(function (_, i) { var p = pt(i, R); return '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" class="radar__axis"/>'; }).join('');
    var shape = keys.map(function (k, i) { return fmt(pt(i, (R * clamp(f.profile[k], 0, 10)) / 10)); }).join(' ');
    var dots = keys.map(function (k, i) { var p = pt(i, (R * clamp(f.profile[k], 0, 10)) / 10); return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4.5" class="radar__dot"/>'; }).join('');
    var labels = keys.map(function (k, i) {
      var p = pt(i, R + 18);
      var anchor = Math.abs(p[0] - cx) < 4 ? 'middle' : p[0] < cx ? 'end' : 'start';
      return '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 5).toFixed(1) + '" text-anchor="' + anchor + '" class="radar__label">' + esc(t('profile.' + k)) + '</text>';
    }).join('');
    return '<svg class="radar" viewBox="-20 0 440 300" aria-hidden="true" focusable="false">' + rings + axes + '<g class="radar__shape"><polygon points="' + shape + '" class="radar__area"/>' + dots + '</g>' + labels + '</svg>';
  }

  function valueHTML(v) {
    return '<span class="gauge__value" aria-hidden="true"><b>' + v + '</b>/10</span><span class="sr-only">' + esc(t('a11y.outOf', { value: v, max: 10 })) + '</span>';
  }

  var vaseN = 0;
  function vaseSVG() {
    vaseN += 1;
    var shape = 'M30 6H50V22C68 30 76 48 74 66C72 90 58 104 40 104C22 104 8 90 6 66C4 48 12 30 30 22Z';
    var wave = 'M-40 36Q-30 32 -20 36T0 36T20 36T40 36T60 36T80 36T100 36T120 36V120H-40Z';
    var id = 'vc' + vaseN;
    return (
      '<svg class="vase-svg" viewBox="0 0 80 110" aria-hidden="true" focusable="false">' +
        '<defs><clipPath id="' + id + '"><path d="' + shape + '"/></clipPath></defs>' +
        '<path d="' + shape + '" class="vase-svg__glass"/>' +
        '<g clip-path="url(#' + id + ')"><g class="vase-svg__level"><path class="vase-svg__water" d="' + wave + '"/></g></g>' +
        '<path d="M40 8V96" class="vase-svg__stem"/><path d="' + shape + '" class="vase-svg__line"/>' +
        '<path d="M16 60C14 72 18 86 26 94" class="vase-svg__shine"/>' +
      '</svg>'
    );
  }

  function gauges(f) {
    var p = f.profile || {};
    var vases = VASE_KEYS.map(function (k, i) {
      var v = clamp(p[k], 0, 10);
      return '<li class="vase" style="--v:' + v / 10 + ';--i:' + i + '">' + vaseSVG() + '<span class="gauge__label">' + esc(t('profile.' + k)) + '</span>' + valueHTML(v) + '</li>';
    }).join('');
    var cool = clamp(p.cooling, 0, 10);
    var strength = clamp(p.strength, 0, 10);
    var lit = Math.round(strength / 2);
    var coals = '';
    for (var i = 0; i < 5; i++) coals += '<span class="cm-coal' + (i < lit ? ' is-on' : '') + '" style="--k:' + i + '">' + MSP.coal() + '</span>';
    return (
      '<div class="gauges" data-reveal>' +
        '<ul class="vases" role="list">' + vases + '</ul>' +
        '<div class="gauge gauge--frost" style="--v:' + cool / 10 + '">' +
          '<div class="gauge__row"><span class="gauge__label">' + icon('flake') + esc(t('profile.cooling')) + '</span>' + valueHTML(cool) + '</div>' +
          '<div class="frost" aria-hidden="true"><span class="frost__fill"><span class="frost__crystals">' + icon('flake') + icon('flake') + icon('flake') + '</span></span></div>' +
        '</div>' +
        '<div class="gauge gauge--coals">' +
          '<div class="gauge__row"><span class="gauge__label">' + esc(t('profile.strength')) + '</span>' + valueHTML(strength) + '</div>' +
          '<div class="coals" aria-hidden="true">' + coals + '</div>' +
          '<p class="gauge__note">' + esc(MSP.plural('flavor.coalsNote', lit)) + '</p>' +
        '</div>' +
      '</div>'
    );
  }

  function moodLayer(f) {
    var i, out = '';
    if (f.mood === 'night' || f.mood === 'honey') {
      var count = f.mood === 'honey' ? 16 : 28;
      for (i = 0; i < count; i++) {
        out += '<span class="star" style="--x:' + ((i * 37.7) % 100).toFixed(1) + '%;--y:' + ((i * 53.3) % 70).toFixed(1) + '%;--s:' + (1 + ((i * 7) % 3)) + 'px;--tw:' + (2.5 + (i % 5) * 0.7).toFixed(1) + 's;--dl:' + (-(i % 7) * 0.6).toFixed(1) + 's"></span>';
      }
      if (f.mood === 'honey') {
        // tople "gradske" svjetiljke u daljini (bokeh)
        for (i = 0; i < 12; i++) {
          out += '<span class="bokeh" style="--x:' + ((i * 29.3 + 7) % 100).toFixed(1) + '%;--y:' + (55 + (i * 17.7) % 40).toFixed(1) + '%;--s:' + (18 + (i * 11) % 34) + 'px;--dur:' + (5 + (i % 4)).toFixed(1) + 's;--dl:' + (-(i % 5) * 0.9).toFixed(1) + 's"></span>';
        }
        return '<div class="mood mood--honey" aria-hidden="true">' + out + '</div>';
      }
      return '<div class="mood mood--night" aria-hidden="true"><span class="mood__moon"></span>' + out + '</div>';
    }
    if (f.mood === 'ice') {
      for (i = 0; i < 34; i++) {
        out += '<span class="flake flake--ice" style="--x:' + ((i * 37.9) % 100).toFixed(1) + '%;--y:' + ((i * 23.3) % 100).toFixed(1) + '%;--s:' + (7 + (i % 5) * 4) + 'px;--dur:' + (7 + (i % 5) * 1.6).toFixed(1) + 's;--dl:' + (-(i % 9) * 1.1).toFixed(1) + 's">' + icon('flake') + '</span>';
      }
      return '<div class="mood mood--ice" aria-hidden="true">' + out + '</div>';
    }
    if (f.mood === 'frost') {
      for (i = 0; i < 22; i++) {
        out += '<span class="flake" style="--x:' + ((i * 41.3) % 100).toFixed(1) + '%;--y:' + ((i * 29.7) % 100).toFixed(1) + '%;--s:' + (6 + (i % 4) * 4) + 'px;--dur:' + (9 + (i % 5) * 2) + 's;--dl:' + (-(i % 9) * 1.3).toFixed(1) + 's">' + icon('flake') + '</span>';
      }
      return '<div class="mood mood--frost" aria-hidden="true">' + out + '</div>';
    }
    if (f.mood === 'mist') {
      // Blue Mist: meki slojevi izmaglice koji polako plove preko stranice
      for (i = 0; i < 5; i++) {
        out += '<span class="mist" style="--k:' + i + ';--y:' + (12 + i * 17) + '%;--dur:' + (26 + i * 7) + 's;--dl:' + (-i * 6) + 's"></span>';
      }
      return '<div class="mood mood--mist" aria-hidden="true">' + out + '</div>';
    }
    if (f.mood === 'supernova') {
      // Supernova: zvijezda bljesne i eksplodira, talas se raširi, a krhotine se pretvore u ledeni dim
      for (i = 0; i < 30; i++) {
        out += '<span class="star" style="--x:' + ((i * 37.7) % 100).toFixed(1) + '%;--y:' + ((i * 53.3) % 92).toFixed(1) + '%;--s:' + (1 + ((i * 7) % 3)) + 'px;--tw:' + (2.5 + (i % 5) * 0.7).toFixed(1) + 's;--dl:' + (-(i % 7) * 0.6).toFixed(1) + 's"></span>';
      }
      var rays = '';
      for (i = 0; i < 12; i++) rays += '<span class="sn__ray" style="--a:' + (i * 30 + (i % 2) * 9) + 'deg;--l:' + (i % 3 ? 0.7 : 1) + '"></span>';
      var shards = '';
      for (i = 0; i < 16; i++) {
        var a = (i / 16) * Math.PI * 2 + (i % 3) * 0.2;
        var d = 120 + (i * 47) % 160;
        shards += '<span class="sn__shard" style="--dx:' + (Math.cos(a) * d).toFixed(0) + 'px;--dy:' + (Math.sin(a) * d).toFixed(0) + 'px;--s:' + (8 + (i % 4) * 5) + 'px;--dl:' + (0.55 + (i % 5) * 0.05).toFixed(2) + 's">' + icon('flake') + '</span>';
      }
      return (
        '<div class="mood mood--supernova" aria-hidden="true">' + out +
          '<div class="sn" data-supernova>' +
            '<span class="sn__nebula"></span>' +
            '<span class="sn__ring"></span><span class="sn__ring sn__ring--2"></span>' +
            '<span class="sn__rays">' + rays + '</span>' +
            '<span class="sn__core"></span>' +
            shards +
          '</div>' +
        '</div>'
      );
    }
    if (f.mood === 'soda' || f.mood === 'fizz') {
      // limunada (soda) i kola / sode (fizz): sitni mjehurići koji se dižu kao u gaziranom piću
      for (i = 0; i < 30; i++) {
        out += '<span class="fizz" style="--x:' + ((i * 37.3 + 3) % 100).toFixed(1) + '%;--s:' + (5 + (i * 7) % 12) + 'px;--dur:' + (4 + (i % 6) * 0.9).toFixed(1) + 's;--dl:' + (-(i % 11) * 0.7).toFixed(1) + 's;--sway:' + ((i % 5) - 2) * 6 + 'px"></span>';
      }
      return '<div class="mood mood--' + f.mood + '" aria-hidden="true">' + out + '</div>';
    }
    return '';
  }

  function frostEdges() {
    return '<div class="frost-edges" aria-hidden="true">' + ['tl', 'tr', 'bl', 'br'].map(function (c) {
      return '<span class="frost-corner frost-corner--' + c + '">' + MSP.frostCorner() + '</span>';
    }).join('') + '</div>';
  }

  function pagerLink(f, dir) {
    var th = V.themeFor(f);
    var art = V.byIntensity(f).slice(0, 3).map(function (ing, i) {
      return '<span class="pager__ing" style="--i:' + i + '">' + MSP.illustrate(ing.illustration, { color: ing.color }) + '</span>';
    }).join('');
    return (
      '<a class="pager__link pager__link--' + dir + '" href="' + V.flavorUrl(f) + '" data-veil="' + th.veil + '" rel="' + dir + '" style="' +
        '--pl-bg:' + th.bg + ';--pl-text:' + th.text + ';--pl-muted:' + th.muted + ';--pl-glow:' + th.surface2 + '">' +
        '<span class="pager__art" aria-hidden="true">' + art + '</span>' +
        '<span class="pager__text">' +
          '<span class="pager__dir">' + (dir === 'prev' ? icon('arrowLeft') : '') + esc(t(dir === 'prev' ? 'flavor.prev' : 'flavor.next')) + (dir === 'next' ? icon('arrowRight') : '') + '</span>' +
          '<span class="pager__brand">' + esc(f.brand) + '</span>' +
          '<span class="pager__name">' + esc(f.name) + '</span>' +
        '</span>' +
      '</a>'
    );
  }

  /** "ananas, banana i menta" / "pineapple, banana & mint" */
  /**
   * Česta pitanja za okus, složena iz podataka okusa (opis, jačina, list, hlađenje, miksevi, slični okusi).
   * Okus može imati i svoja pitanja (f.faq), tada se koriste ona.
   */
  V.flavorFaq = function (f) {
    var name = f.brand + ' ' + f.name;
    var P = f.profile || {};
    // stranica se crta na jednom jeziku, pa je tekst isti pod oba ključa (V.faqSection čita L(...))
    var both = function (fn) { var v = fn(); var o = { bs: v, en: v }; o[MSP.lang] = v; return o; };
    var level = function (n, cuts, keys) { for (var i = 0; i < cuts.length; i++) if (n <= cuts[i]) return keys[i]; return keys[keys.length - 1]; };
    var andList = function (arr) {
      if (arr.length < 2) return arr.join('');
      return arr.slice(0, -1).join(', ') + MSP.and() + arr[arr.length - 1];
    };
    var items = [];
    var desc = L(f.description) || [];
    if (desc.length) items.push({ q: both(function () { return t('faq.tasteQ', { name: name }); }), a: both(function () { return (L(f.description) || [])[0]; }) });
    if (typeof P.strength === 'number') {
      items.push({
        q: both(function () { return t('faq.strongQ', { name: name }); }),
        a: both(function () {
          var k = level(P.strength, [4, 6, 8], ['mild', 'medium', 'strong', 'veryStrong']);
          var leaf = L(f.tobaccoType) || t('leaf.' + V.leafOf(f));
          return t('faq.strongA.' + k, { n: P.strength }) + ' ' + t('faq.leafA', { leaf: leaf }) + ' ' + t('faq.note');
        })
      });
    }
    if (typeof P.cooling === 'number') {
      items.push({
        q: both(function () { return t('faq.coolQ', { name: name }); }),
        a: both(function () { return t('faq.coolA.' + level(P.cooling, [0, 3, 6], ['none', 'light', 'medium', 'strong']), { n: P.cooling }); })
      });
    }
    if ((L(f.mixIdeas) || []).length) {
      items.push({ q: both(function () { return t('faq.mixQ', { name: name }); }), a: both(function () { return (L(f.mixIdeas) || []).slice(0, 2).join(' '); }) });
    }
    var sim = (f.similar || []).map(V.flavorById).filter(Boolean).slice(0, 3);
    if (sim.length) {
      items.push({
        q: both(function () { return t('faq.similarQ', { name: name }); }),
        a: both(function () { return t('faq.similarA', { list: andList(sim.map(function (x) { return x.brand + ' ' + x.name; })) }); })
      });
    }
    return items;
  };

  V.ingredientList = function (f) {
    var names = (f.ingredients || []).map(function (i) { return MSP.lower(L(i.name)); });
    if (names.length < 2) return names.join('');
    return names.slice(0, -1).join(t('flavor.listJoin')) + t('flavor.listLast') + names[names.length - 1];
  };

  function pageFlavor(f, crumbs) {
    var th = V.themeFor(f);
    var ings = V.byIntensity(f);
    var all = V.flavors();
    var idx = all.indexOf(f);
    var count = all.length;
    var prev = count > 1 ? all[(idx - 1 + count) % count] : null;
    var next = count > 1 ? all[(idx + 1) % count] : null;
    if (prev && prev === next) prev = null;
    var similar = V.similarByLeaf(f, 3);
    var brand = V.brandOf(f);
    var num = 0;
    function nextNum() { num += 1; return (num < 10 ? '0' : '') + num; }

    var words = String(f.name).split(/\s+/);
    var ci = 0;
    var nameWords = words.map(function (w) {
      return '<span class="w">' + Array.from(w).map(function (ch) { return '<span class="ch" style="--c:' + (ci++) + '">' + esc(ch) + '</span>'; }).join('') + '</span>';
    }).join(' ');
    var longest = words.reduce(function (m, w) { return Math.max(m, w.length); }, 1);
    // Veličina naslova ("koliko slova mora stati u red"; slovo je u prosjeku ~0,62 širine fonta):
    // na desktopu višerječni naziv (npr. "Blue Mist") staje u jedan red, da ne bude dvostruko viši od "Dubai";
    // na mobitelu smije u dva reda, da ne bude sitan. Najduža riječ uvijek mora stati.
    var total = String(f.name).length;
    var fitMobile = words.length < 2 ? longest : Math.max(longest, Math.ceil(total * 0.31));
    var fitDesktop = words.length < 2 ? longest : Math.max(longest, Math.ceil(total * 0.62));
    var tags = (f.tags || []).map(function (tag) { return '<li class="tag">' + esc(MSP.tagLabel(tag)) + '</li>'; }).join('');
    var floaterIngs = f.mood === 'frost'
      ? ings.concat([{ illustration: 'kristal', color: '#dff4ff' }])
      : f.mood === 'ice'
        ? [{ illustration: 'bomboni', color: '#ff4fa3' }, { illustration: 'bomboni', color: '#7a5cff' }, { illustration: 'kocka', color: '#bfeeff' }].concat(ings)
        : ings;
    var desc = L(f.description) || [];
    var mixIdeas = L(f.mixIdeas) || [];

    return (
      '<article class="flavor">' +
        (f.mood === 'ice' ? frostEdges() : '') +
        '<section class="hero fhero" aria-labelledby="flavor-title">' +
          moodLayer(f) +
          floaters(floaterIngs, FLAVOR_SLOTS) +
          crumbs +
          '<div class="container fhero__inner">' +
            '<div class="fhero__copy" data-depth="-0.1" data-scroll-only>' +
              '<h1 class="fhero__name" id="flavor-title" tabindex="-1">' +
                (brand
                  ? '<a class="fhero__brand anim-in" style="--i:0" href="' + V.brandUrl(brand) + '">' + esc(f.brand) + '</a> '
                  : '<span class="fhero__brand anim-in" style="--i:0">' + esc(f.brand) + '</span> ') +
                '<span class="sr-only">' + esc(f.name) + '</span>' +
                '<span class="fhero__title" id="flavor-name" aria-hidden="true" style="--chars:' + fitMobile + ';--chars-d:' + fitDesktop + '">' + nameWords + '</span>' +
              '</h1>' +
              '<p class="fhero__lead anim-in" style="--i:5">' + esc(L(f.shortDescription)) + '</p>' +
              (tags ? '<ul class="tags anim-in" style="--i:6" role="list">' + tags + '</ul>' : '') +
              V.collectionBadges(f) +
              V.leafNote(f) +
              V.verifiedBadge(f) +
              '<p class="fhero__actions anim-in" style="--i:8">' + V.shelfButton(f, 'btn') + V.shareButton('flavor', f.id) + '</p>' +
              V.rateWidget('flavor', f.id, f.brand + ' ' + f.name, 9) +
            '</div>' +
            '<div class="fhero__stage">' + V.hookahStage(th, ings.slice(0, 4)) + '</div>' +
          '</div>' +
          '<div class="scroll-cue anim-in" style="--i:8" aria-hidden="true"><span>' + esc(t('flavor.scrollCue')) + '</span><span class="scroll-cue__line"></span></div>' +
        '</section>' +

        '<section class="fsec" aria-labelledby="sec-ingredients"><div class="container">' +
          sectionHead(nextNum(), t('flavor.ingredientsTitle'), t('flavor.ingredientsIntro'), 'sec-ingredients') +
          '<ul class="ings" role="list">' + ingredientsList(f, th) + '</ul>' +
          ingredientLinks(f) +
        '</div></section>' +

        '<section class="fsec fsec--alt" aria-labelledby="sec-profile"><div class="container profile">' +
          '<div class="profile__intro">' +
            sectionHead(nextNum(), t('flavor.profileTitle'), t('flavor.profileIntro'), 'sec-profile') +
            '<div class="radar-wrap" data-reveal>' + radar(f) + '</div>' +
            (V.fmapLink ? V.fmapLink(f) : '') +
          '</div>' +
          gauges(f) +
        '</div></section>' +

        '<section class="fsec" aria-labelledby="sec-about"><div class="container about">' +
          '<div class="about__text">' +
            sectionHead(nextNum(), t('flavor.aboutTitle'), '', 'sec-about') +
            '<div class="prose" data-reveal>' + desc.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' +
          '</div>' +
          '<aside class="facts" data-reveal aria-labelledby="facts-title">' +
            '<h3 class="facts__title" id="facts-title">' + esc(t('flavor.factsTitle')) + '</h3>' +
            '<dl class="facts__list">' +
              '<div><dt>' + esc(t('flavor.factBrand')) + '</dt><dd>' + (brand ? '<a href="' + V.brandUrl(brand) + '">' + esc(f.brand) + '</a>' : esc(f.brand)) + '</dd></div>' +
              '<div><dt>' + esc(t('flavor.factFlavor')) + '</dt><dd>' + esc(f.name) + '</dd></div>' +
              '<div><dt>' + icon('leaf') + esc(t('flavor.factTobacco')) + '</dt><dd>' + esc(L(f.tobaccoType) || t('leaf.' + V.leafOf(f))) + '</dd></div>' +
              '<div><dt>' + esc(t('flavor.factIngredients')) + '</dt><dd>' + esc(V.byIntensity(f).map(function (i) { return L(i.name); }).join(', ')) + '</dd></div>' +
              '<div><dt>' + esc(t('flavor.factTags')) + '</dt><dd>' + esc((f.tags || []).map(MSP.tagLabel).join(', ')) + '</dd></div>' +
              (f.verified ? '<div><dt>' + icon('check') + esc(t('verified.fact')) + '</dt><dd>' + esc(t('verified.factValue', { name: f.brand, date: V.verifiedDate(f.verified) })) + '</dd></div>' : '') +
            '</dl>' +
            '<p class="facts__report"><a class="btn btn--ghost" href="' + V.reportUrl(f) + '">' + icon('alert') + '<span>' + esc(t('forms.reportButton')) + '</span></a></p>' +
          '</aside>' +
        '</div></section>' +

        (mixIdeas.length
          ? '<section class="fsec fsec--alt" aria-labelledby="sec-mixes"><div class="container">' +
              sectionHead(nextNum(), t('flavor.mixesTitle'), t('flavor.mixesIntro'), 'sec-mixes') +
              '<ol class="mixes" role="list">' + mixIdeas.map(function (m, i) {
                return '<li class="mix" data-reveal style="--i:' + i + '"><span class="mix__num" aria-hidden="true">0' + (i + 1) + '</span>' + icon('mix', 'mix__icon') + '<p>' + esc(m) + '</p></li>';
              }).join('') + '</ol>' +
            '</div></section>'
          : '') +

        (similar.light.length || similar.dark.length
          ? '<section class="fsec" aria-labelledby="sec-similar"><div class="container">' +
              sectionHead(nextNum(), t('flavor.similarTitle'), t('flavor.similarIntro'), 'sec-similar') +
              '<div id="similar-grid">' + ['light', 'dark'].filter(function (k) { return similar[k].length; }).map(function (k) {
                return '<h3 class="simleaf__h simleaf__h--' + k + '">' + icon('leaf') + esc(t('leaf.' + k)) + '</h3>' +
                  '<ul class="grid grid--similar" role="list">' +
                    similar[k].map(function (s, i) { return '<li class="grid__item" data-reveal style="--i:' + i + '">' + V.card(s, 'h4') + '</li>'; }).join('') +
                  '</ul>';
              }).join('') + '</div>' +
            '</div></section>'
          : '') +

        V.flavorRecipesSection(f, nextNum) +
        V.flavorCompareSection(f, nextNum) +
        V.faqSection(f.faq || V.flavorFaq(f), 'flavor-faq') +
        '<nav class="pager container' + (prev && next ? '' : ' pager--single') + '" aria-label="' + esc(t('flavor.pagerLabel')) + '">' +
          (prev ? pagerLink(prev, 'prev') : '') + (next ? pagerLink(next, 'next') : '') +
          '<a class="btn btn--ghost pager__back" href="' + V.url('home') + '#svi-okusi">' + icon('arrowLeft') + '<span>' + esc(t('nav.backToAll')) + '</span></a>' +
        '</nav>' +
      '</article>'
    );
  }

  /* ------------------------------------------------------------------ */
  /* Rječnik                                                             */
  /* ------------------------------------------------------------------ */

  var ALPHABET = {
    bs: 'A B C Č Ć D Dž Đ E F G H I J K L Lj M N Nj O P R S Š T U V Z Ž'.split(' '),
    en: 'A B C D E F G H I J K L M N O P Q R S T U V W X Y Z'.split(' '),
    de: 'A B C D E F G H I J K L M N O P Q R S T U V W X Y Z'.split(' '),
    ru: 'А Б В Г Д Е Ж З И К Л М Н О П Р С Т У Ф Х Ц Ч Ш Щ Э Ю Я'.split(' ')
  };

  function letterOf(term) {
    var two = term.slice(0, 2);
    if (MSP.lang === 'bs' && /^(Dž|Lj|Nj)$/i.test(two)) return two.charAt(0).toUpperCase() + two.charAt(1).toLowerCase();
    var ch = term.charAt(0).toUpperCase();
    if (MSP.lang === 'ru') return ch === 'Ё' ? 'Е' : ch; // Й ostaje Й
    if (MSP.lang !== 'bs') ch = ch.normalize('NFD').replace(/[̀-ͯ]/g, '');
    return ch;
  }

  function sortedTerms() {
    return V.glossary().slice().sort(function (a, b) { return L(a.term).localeCompare(L(b.term), MSP.lang); });
  }

  function termLinks(g) {
    var links = [];
    if (g.guide) links.push('<a class="gl-link" href="' + V.guideStepUrl(g.guide) + '">' + icon('arrowRight') + esc(t('glossary.seeGuide')) + '</a>');
    if (g.gear) links.push('<a class="gl-link" href="' + V.url('gear') + '#oprema-' + g.gear + '">' + icon('arrowRight') + esc(t('glossary.seeGear')) + '</a>');
    return links.join('');
  }

  function termRelated(g) {
    return (g.related || []).map(V.glossaryById).filter(Boolean).map(function (r) {
      return '<a class="gl-rel" href="' + V.termUrl(r) + '">' + esc(L(r.term)) + '</a>';
    }).join('');
  }

  function termCard(g) {
    var aka = L(g.aka) || [];
    var rel = termRelated(g);
    var links = termLinks(g);
    return (
      '<li class="gl-card" id="pojam-' + g.id + '" data-id="' + g.id + '">' +
        '<h3 class="gl-card__h">' +
          '<button type="button" class="gl-card__btn" aria-expanded="false" aria-controls="gl-panel-' + g.id + '">' +
            '<span class="gl-card__icon">' + MSP.glossaryIcon(g.icon) + '</span>' +
            '<span class="gl-card__txt"><span class="gl-card__term">' + esc(L(g.term)) + '</span><span class="gl-card__short">' + esc(L(g.short)) + '</span></span>' +
            '<span class="gl-card__chev" aria-hidden="true"></span>' +
          '</button>' +
        '</h3>' +
        '<div class="gl-card__panel" id="gl-panel-' + g.id + '" role="region" aria-label="' + esc(L(g.term)) + '">' +
          '<div class="gl-card__inner">' +
            (aka.length ? '<p class="gl-card__aka">' + esc(t('glossary.also')) + ': ' + esc(aka.join(', ')) + '</p>' : '') +
            (L(g.text) || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
            (links ? '<p class="gl-card__links">' + links + '</p>' : '') +
            (rel ? '<p class="gl-card__related"><span>' + esc(t('glossary.related')) + ':</span> ' + rel + '</p>' : '') +
            '<p class="gl-card__perma"><a href="' + V.termUrl(g) + '">' + icon('link') + esc(t('glossary.openTerm')) + '</a></p>' +
          '</div>' +
        '</div>' +
      '</li>'
    );
  }

  function pageGlossary(crumbs) {
    var terms = sortedTerms();
    var groups = {};
    terms.forEach(function (g) { var l = letterOf(L(g.term)); (groups[l] = groups[l] || []).push(g); });
    var alpha = ALPHABET[MSP.lang];
    var letters = alpha.map(function (l) {
      return '<li><button type="button" class="gl-letter" data-letter="' + l + '"' + (groups[l] ? '' : ' disabled') + '>' + l + '</button></li>';
    }).join('');
    var list = alpha.filter(function (l) { return groups[l]; }).map(function (l) {
      return (
        '<section class="gl-group" data-letter="' + l + '" aria-labelledby="gl-l-' + l + '">' +
          '<h2 class="gl-group__letter" id="gl-l-' + l + '" tabindex="-1">' + l + '</h2>' +
          '<ul class="gl-group__list" role="list">' + groups[l].map(termCard).join('') + '</ul>' +
        '</section>'
      );
    }).join('');
    return (
      pageHero({ id: 'gl-title', eyebrow: t('glossary.eyebrow'), title: t('glossary.title'), lead: t('glossary.lead'), crumbs: crumbs }) +
      '<section class="gl"><div class="container">' +
        '<div class="gl__tools">' +
          '<form class="search search--small" role="search" id="gl-form">' +
            '<label class="sr-only" for="gl-search">' + esc(t('glossary.searchLabel')) + '</label>' +
            '<span class="search__icon" aria-hidden="true">' + icon('search') + '</span>' +
            '<input class="search__input" id="gl-search" type="search" autocomplete="off" spellcheck="false" placeholder="' + esc(t('glossary.searchPlaceholder')) + '">' +
          '</form>' +
          '<p class="gl__count" id="gl-count" aria-live="polite">' + esc(MSP.plural('glossary.count', terms.length)) + '</p>' +
        '</div>' +
        '<nav class="gl__letters" aria-label="' + esc(t('glossary.lettersLabel')) + '"><ul role="list">' + letters + '</ul></nav>' +
        '<div class="gl__list" id="gl-list">' + list + '</div>' +
        '<p class="gl__empty" id="gl-empty" hidden>' + esc(t('glossary.empty')) + '</p>' +
      '</div></section>'
    );
  }

  function pageTerm(g, crumbs) {
    var aka = L(g.aka) || [];
    var rel = termRelated(g);
    var links = termLinks(g);
    var others = sortedTerms().filter(function (x) { return x !== g; }).map(function (x) {
      return '<li><a class="term-chip" href="' + V.termUrl(x) + '">' + esc(L(x.term)) + '</a></li>';
    }).join('');
    return (
      '<section class="phero term-hero" aria-labelledby="term-title">' +
        crumbs +
        '<div class="container phero__inner">' +
          '<div class="phero__copy">' +
            '<p class="eyebrow anim-in" style="--i:0"><span class="eyebrow__dot" aria-hidden="true"></span>' + esc(t('glossary.eyebrow')) + '</p>' +
            '<h1 class="phero__title anim-in" style="--i:1" id="term-title" tabindex="-1">' + esc(L(g.term)) + '</h1>' +
            '<p class="phero__lead anim-in" style="--i:2">' + esc(L(g.short)) + '</p>' +
          '</div>' +
          '<span class="term-hero__icon anim-in" style="--i:2" aria-hidden="true">' + MSP.glossaryIcon(g.icon) + '</span>' +
        '</div>' +
      '</section>' +
      '<section class="fsec term-body"><div class="container term-body__inner">' +
        '<div class="prose" data-reveal>' +
          (aka.length ? '<p class="gl-card__aka">' + esc(t('glossary.also')) + ': ' + esc(aka.join(', ')) + '</p>' : '') +
          (L(g.text) || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
          (links ? '<p class="gl-card__links">' + links + '</p>' : '') +
          (rel ? '<p class="gl-card__related"><span>' + esc(t('glossary.related')) + ':</span> ' + rel + '</p>' : '') +
        '</div>' +
      '</div></section>' +
      '<section class="fsec fsec--alt" aria-labelledby="term-others"><div class="container">' +
        '<h2 class="mix__h" id="term-others">' + esc(t('glossary.otherTerms')) + '</h2>' +
        '<ul class="term-chips" role="list">' + others + '</ul>' +
        '<p><a class="btn btn--ghost" href="' + V.url('glossary') + '">' + icon('arrowLeft') + '<span>' + esc(t('glossary.allTerms')) + '</span></a></p>' +
      '</div></section>'
    );
  }

  /* ------------------------------------------------------------------ */
  /* Oprema                                                              */
  /* ------------------------------------------------------------------ */

  function gearCard(cat, item, i) {
    var ratings = Object.keys(cat.ratings).map(function (k) { return coalRating(item.ratings[k] || 0, L(cat.ratings[k])); }).join('');
    var name = L(item.name);
    var label = item.juice ? t('gear.cutawayLabel', { name: name, juice: L(item.juice) }) : name;
    return (
      '<li class="gcard" data-reveal style="--i:' + i + '" id="oprema-' + item.id + '">' +
        '<div class="gcard__visual" role="img" aria-label="' + esc(label) + '">' + MSP.gearVisual(item.visual) +
          (item.juice ? '<p class="gcard__legend" aria-hidden="true"><span class="lg lg--heat"></span>' + esc(t('gear.legendHeat')) + '<span class="lg lg--juice"></span>' + esc(t('gear.legendJuice')) + '</p>' : '') +
        '</div>' +
        '<h3 class="gcard__name">' + esc(name) + '</h3>' +
        '<p class="gcard__short">' + esc(L(item.short)) + '</p>' +
        (L(item.text) || []).map(function (p) { return '<p class="gcard__text">' + esc(p) + '</p>'; }).join('') +
        '<div class="gcard__ratings">' + ratings + '</div>' +
        '<p class="gcard__suits"><strong>' + esc(t('gear.suits')) + ':</strong> ' + esc(L(item.suits)) + '</p>' +
        '<div class="gcard__pc">' +
          '<div><h4>' + esc(t('gear.pros')) + '</h4><ul>' + L(item.pros).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></div>' +
          '<div><h4>' + esc(t('gear.cons')) + '</h4><ul>' + L(item.cons).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></div>' +
        '</div>' +
        (item.warning ? '<p class="gcard__warn" role="note">' + icon('alert') + '<span><strong>' + esc(t('gear.warning')) + ':</strong> ' + esc(L(item.warning)) + '</span></p>' : '') +
      '</li>'
    );
  }

  function compareColumn(cat, item) {
    return (
      '<div class="cmp__col">' +
        '<div class="cmp__visual" aria-hidden="true">' + MSP.gearVisual(item.visual) + '</div>' +
        '<h3 class="cmp__name">' + esc(L(item.name)) + '</h3>' +
        '<div class="gcard__ratings">' + Object.keys(cat.ratings).map(function (k) { return coalRating(item.ratings[k] || 0, L(cat.ratings[k])); }).join('') + '</div>' +
        '<p class="gcard__suits"><strong>' + esc(t('gear.suits')) + ':</strong> ' + esc(L(item.suits)) + '</p>' +
      '</div>'
    );
  }

  /** Dijelovi poređenja (koristi i browser pri promjeni izbora). */
  V.compare = function (catKey, a, b) {
    var cat = (root.GEAR || {}).categories[catKey];
    var picker = function (which, sel) {
      return '<span class="segctl__label">' + esc(t(which === 'a' ? 'gear.compareLeft' : 'gear.compareRight')) + '</span>' +
        cat.items.map(function (it, i) {
          return '<button type="button" class="seg-btn" data-which="' + which + '" data-i="' + i + '" aria-pressed="' + (sel === i) + '">' + esc(L(it.name).replace(/ \(.*\)/, '')) + '</button>';
        }).join('');
    };
    return {
      a: picker('a', a),
      b: picker('b', b),
      cols: compareColumn(cat, cat.items[a]) + '<span class="cmp__vs" aria-hidden="true">vs</span>' + compareColumn(cat, cat.items[b])
    };
  };

  function pageGear(crumbs) {
    var G = root.GEAR || { categories: {} };
    var sec = function (num, key, titleKey, introKey) {
      var cat = G.categories[key];
      if (!cat) return '';
      return (
        '<section class="fsec' + (num % 2 ? '' : ' fsec--alt') + '" aria-labelledby="gear-' + key + '" id="oprema-' + key + '"><div class="container">' +
          sectionHead('0' + num, t(titleKey), t(introKey), 'gear-' + key) +
          '<ul class="gcards gcards--' + cat.items.length + '" role="list">' + cat.items.map(function (it, i) { return gearCard(cat, it, i); }).join('') + '</ul>' +
        '</div></section>'
      );
    };
    var tabs = [['bowls', 'gear.compareBowls'], ['coals', 'gear.compareCoals'], ['heat', 'gear.compareHeat']];
    var cmp = V.compare('bowls', 0, 1);
    return (
      pageHero({ id: 'gear-title', eyebrow: t('gear.eyebrow'), title: t('gear.title'), lead: t('gear.lead'), crumbs: crumbs }) +
      sec(1, 'bowls', 'gear.bowlsTitle', 'gear.bowlsIntro') +
      sec(2, 'coals', 'gear.coalsTitle', 'gear.coalsIntro') +
      sec(3, 'heat', 'gear.heatTitle', 'gear.heatIntro') +
      '<section class="fsec fsec--alt" aria-labelledby="gear-compare"><div class="container">' +
        sectionHead('04', t('gear.compareTitle'), t('gear.compareIntro'), 'gear-compare') +
        '<div class="cmp" data-reveal>' +
          '<div class="segctl" role="group" aria-label="' + esc(t('gear.compareTitle')) + '" id="cmp-cat">' +
            tabs.map(function (tb, i) { return '<button type="button" class="seg-btn" data-cat="' + tb[0] + '" aria-pressed="' + (i === 0) + '">' + esc(t(tb[1])) + '</button>'; }).join('') +
          '</div>' +
          '<div class="cmp__pickers">' +
            '<div class="segctl segctl--sm" role="group" aria-label="' + esc(t('gear.compareLeft')) + '" id="cmp-a">' + cmp.a + '</div>' +
            '<div class="segctl segctl--sm" role="group" aria-label="' + esc(t('gear.compareRight')) + '" id="cmp-b">' + cmp.b + '</div>' +
          '</div>' +
          '<div class="cmp__cols" id="cmp-cols" aria-live="polite">' + cmp.cols + '</div>' +
          '<p class="cmp__note">' + esc(t('gear.ratingNote')) + '</p>' +
        '</div>' +
      '</div></section>' +
      '<section class="fsec" aria-labelledby="gear-rec"><div class="container">' +
        '<div class="recommend" data-reveal>' +
          '<span class="recommend__coal" aria-hidden="true">' + MSP.coal() + '</span>' +
          '<div><h2 class="recommend__title" id="gear-rec">' + esc(t('gear.recommendTitle')) + '</h2>' +
          (L(G.recommendation) || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' +
        '</div>' +
      '</div></section>'
    );
  }

  /* ------------------------------------------------------------------ */
  /* Vodič                                                               */
  /* ------------------------------------------------------------------ */

  V.guideSteps = function () { return (root.GUIDE && root.GUIDE.steps) || []; };

  function stepArticle(s, n, total) {
    var cmp = s.compare ? '<div class="gstep__compare">' + s.compare.map(function (c) {
      return '<div class="gstep__cmp"><h3>' + esc(L(c.title)) + '</h3><p>' + esc(L(c.text)) + '</p></div>';
    }).join('') + '</div>' : '';
    return (
      '<article class="gstep' + (n === 1 ? ' is-current' : '') + '" data-step="' + n + '" id="korak-' + n + '" aria-labelledby="gstep-title-' + n + '">' +
        '<p class="gstep__num">' + esc(t('guide.stepOf', { n: n, total: total })) + '</p>' +
        '<h2 class="gstep__title" id="gstep-title-' + n + '" tabindex="-1">' + esc(L(s.title)) + '</h2>' +
        (L(s.text) || []).map(function (p) { return '<p class="gstep__text">' + linkTerms(p) + '</p>'; }).join('') +
        cmp +
        (s.tip ? '<p class="gstep__tip"><strong>' + esc(t('guide.tipLabel')) + ':</strong> ' + linkTerms(L(s.tip)) + '</p>' : '') +
      '</article>'
    );
  }

  /**
   * Česta pitanja: pitanje je naslov (h3) u <summary>, odgovor je odmah u HTML-u (vidi ga i pretraživač).
   * items: [{ q: {bs, en}, a: {bs, en} }]
   */
  V.faqSection = function (items, id) {
    if (!items || !items.length) return '';
    // build skuplja pitanja sa stranice za FAQPage strukturirane podatke (isti tekst koji je vidljiv)
    if (V.faqLog) items.forEach(function (it) { V.faqLog.push({ q: L(it.q), a: L(it.a) }); });
    return '<section class="fsec faq" aria-labelledby="' + id + '"><div class="container">' +
      '<header class="faq__head" data-reveal><p class="eyebrow"><span class="eyebrow__dot" aria-hidden="true"></span>' + esc(t('faq.eyebrow')) + '</p>' +
        '<h2 class="faq__title" id="' + id + '">' + esc(t('faq.title')) + '</h2></header>' +
      '<div class="faq__list">' + items.map(function (it, i) {
        return '<details class="faq__item"' + (i === 0 ? ' open' : '') + '><summary class="faq__q"><h3>' + esc(L(it.q)) + '</h3>' + icon('chevronDown') + '</summary>' +
          '<p class="faq__a">' + esc(L(it.a)) + '</p>' +
          // links: id-jevi okusa, linkovi ispod odgovora (nisu dio teksta za FAQPage)
          (it.links ? '<p class="faq__links">' + it.links.map(V.flavorById).filter(Boolean).map(function (f) {
            return '<a class="chip" href="' + V.flavorUrl(f) + '">' + esc(f.brand + ' ' + f.name) + '</a>';
          }).join('') + '</p>' : '') + '</details>';
      }).join('') + '</div>' +
    '</div></section>';
  };

  function pageGuide(crumbs) {
    var G = root.GUIDE || { steps: [], safety: { items: [] } };
    var steps = G.steps;
    var total = steps.length;
    var th = V.themeFor(null);
    var dots = steps.map(function (s, i) {
      return '<li><a class="gdot" href="' + V.guideStepUrl(i + 1) + '" data-step="' + (i + 1) + '"' + (i === 0 ? ' aria-current="step"' : '') + ' aria-label="' + esc(t('guide.goToStep', { n: i + 1, title: L(s.title) })) + '"><span aria-hidden="true">' + (i + 1) + '</span></a></li>';
    }).join('');
    var safetyIcons = {
      air: '<path d="M4 10h11a3 3 0 1 0-3-3M4 14h15a3 3 0 1 1-3 3M4 18h7"/>',
      eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
      child: '<circle cx="12" cy="6" r="3"/><path d="M12 9v7M8 12h8M9 21l3-5 3 5"/>'
    };
    var hose = 'M10 20C120 4 200 36 320 20S520 4 640 20S860 36 990 20';
    return (
      pageHero({ id: 'guide-title', eyebrow: t('guide.eyebrow'), title: t('guide.title'), lead: t('guide.lead'), crumbs: crumbs }) +
      '<section class="guide" style="--progress:0"><div class="container">' +
        '<div class="guide__progress">' +
          '<svg class="hose-bar" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="hose-bar__track" d="' + hose + '" pathLength="1"/><path class="hose-bar__fill" d="' + hose + '" pathLength="1"/></svg>' +
          '<ol class="gdots" role="list" aria-label="' + esc(t('guide.stepsLabel')) + '">' + dots + '</ol>' +
        '</div>' +
        '<div class="guide__grid">' +
          '<div class="guide__stage">' +
            '<div class="guide__scene" role="img" aria-label="' + esc(t('guide.sceneLabel', { title: L(steps[0].title) })) + '">' + MSP.guideScene().replace('class="gs"', 'class="gs has-water" data-step="1"') + '</div>' +
            '<div class="guide__live" hidden>' + V.hookahStage(th) + '</div>' +
          '</div>' +
          '<div class="guide__panel">' +
            '<div class="gsteps" aria-live="polite">' + steps.map(function (s, i) { return stepArticle(s, i + 1, total); }).join('') + '</div>' +
            '<div class="guide__nav">' +
              '<button type="button" class="btn btn--ghost" data-guide="prev" disabled>' + icon('arrowLeft') + '<span>' + esc(t('guide.prev')) + '</span></button>' +
              '<button type="button" class="btn btn--primary" data-guide="next"><span>' + esc(t('guide.next')) + '</span>' + icon('arrowRight') + '</button>' +
            '</div>' +
            '<p class="guide__hint">' + esc(t('guide.keysHint')) + '</p>' +
          '</div>' +
        '</div>' +
      '</div></section>' +
      '<section class="fsec" aria-labelledby="safety-title"><div class="container">' +
        '<div class="safety" data-reveal role="note">' +
          '<div class="safety__head"><span class="safety__icon" aria-hidden="true">' + icon('alert') + '</span>' +
            '<div><p class="safety__eyebrow">' + esc(t('guide.safetyEyebrow')) + '</p><h2 class="safety__title" id="safety-title">' + esc(L(G.safety.title)) + '</h2></div></div>' +
          '<ul class="safety__list" role="list">' + G.safety.items.map(function (it) {
            return '<li class="safety__item"><svg class="safety__ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (safetyIcons[it.icon] || safetyIcons.eye) + '</svg><div><h3>' + esc(L(it.title)) + '</h3><p>' + esc(L(it.text)) + '</p></div></li>';
          }).join('') + '</ul>' +
        '</div>' +
      '</div></section>' +
      V.faqSection(G.faq, 'guide-faq')
    );
  }

  /* ------------------------------------------------------------------ */
  /* Mikser                                                              */
  /* ------------------------------------------------------------------ */

  V.blendPalette = function (a, b, r) {
    var c = C();
    var p = {};
    ['primary', 'secondary', 'accent', 'background', 'text'].forEach(function (k) { p[k] = c.mix(b.palette[k], a.palette[k], r); });
    p.water = c.mix(b.palette.water || b.palette.accent, a.palette.water || a.palette.accent, r);
    return p;
  };

  V.mergedIngredients = function (a, b, r) {
    var map = {};
    function add(f, w, side) {
      (f.ingredients || []).forEach(function (ing) {
        var key = ing.illustration;
        var e = map[key] || (map[key] = { key: key, name: L(ing.name), color: ing.color, value: 0, sides: {}, best: 0 });
        var v = (ing.intensity || 0) * w;
        e.value += v;
        e.sides[side] = true;
        if (v > e.best) { e.best = v; e.name = L(ing.name); e.color = ing.color; }
      });
    }
    add(a, r, 'a');
    add(b, 1 - r, 'b');
    return Object.keys(map).map(function (k) { var e = map[k]; e.shared = !!(e.sides.a && e.sides.b); return e; })
      .sort(function (x, y) { return y.value - x.value; });
  };

  V.blendedProfile = function (a, b, r) {
    var out = {};
    V.PROFILE_KEYS.forEach(function (k) { out[k] = (a.profile[k] || 0) * r + (b.profile[k] || 0) * (1 - r); });
    return out;
  };

  V.mixDescription = function (a, b, r, ings, prof) {
    var andW = ' ' + t('mixer.and') + ' ';
    var name = a.name + ' × ' + b.name;
    var lower = function (s) { return MSP.lower(s); };
    var main = ings.slice(0, 2).map(function (i) { return lower(i.name); }).join(andW);
    var parts = [t('mixer.descStart', { name: name, main: main })];
    var shared = ings.filter(function (i) { return i.shared; }).map(function (i) { return lower(i.name); });
    if (shared.length === 1) parts.push(t('mixer.descSharedOne', { item: shared[0] }));
    else if (shared.length > 1) parts.push(t('mixer.descShared', { items: shared.join(andW) }));
    if (prof.cooling >= 7) parts.push(t('mixer.descCool'));
    else if (prof.freshness >= 8) parts.push(t('mixer.descFresh'));
    if (prof.sweetness >= 7.5) parts.push(t('mixer.descSweet'));
    if (Math.abs(r - 0.5) < 0.01) parts.push(t('mixer.descBalance'));
    else parts.push(t('mixer.descLean', { name: r > 0.5 ? a.name : b.name }));
    var cooler = a.mixRole === 'cooler' ? a : b.mixRole === 'cooler' ? b : null;
    if (cooler) parts.push(t('mixer.descCooler', { name: cooler.name }));
    return parts.join(' ');
  };

  V.mixSlot = function (which, f) {
    var th = V.themeFor(f);
    var art = V.byIntensity(f).slice(0, 3).map(function (ing) { return '<span class="slot__ing">' + MSP.illustrate(ing.illustration, { color: ing.color }) + '</span>'; }).join('');
    return (
      '<button type="button" class="slot slot--' + which + '" data-slot="' + which + '" aria-haspopup="dialog" aria-expanded="false" aria-controls="picker" style="--sl-bg:' + th.bg + ';--sl-text:' + th.text + ';--sl-muted:' + th.muted + '">' +
        '<span class="slot__label">' + esc(t(which === 'a' ? 'mixer.pickA' : 'mixer.pickB')) + '</span>' +
        '<span class="slot__art" aria-hidden="true">' + art + '</span>' +
        '<span class="slot__brand">' + esc(f.brand) + '</span>' +
        '<span class="slot__name">' + esc(f.name) + '</span>' +
        '<span class="slot__change">' + icon('layers') + esc(t('mixer.change')) + '</span>' +
      '</button>'
    );
  };

  V.mixIngredients = function (ings) {
    return ings.map(function (e) {
      var v = Math.min(10, e.value);
      return (
        '<li class="mix-ing' + (e.shared ? ' is-shared' : '') + '" style="--v:' + (v / 10).toFixed(3) + ';--ing:' + e.color + '">' +
          '<span class="mix-ing__art" aria-hidden="true">' + MSP.illustrate(e.key, { color: e.color }) + '</span>' +
          '<span class="mix-ing__name">' + esc(e.name) + (e.shared ? ' <span class="mix-ing__badge">' + esc(t('mixer.shared')) + '</span>' : '') + '</span>' +
          '<span class="mix-ing__val" aria-hidden="true"><b>' + V.formatNum(v) + '</b>/10</span>' +
          '<span class="sr-only">' + esc(t('a11y.outOf', { value: V.formatNum(v), max: 10 })) + '</span>' +
          '<span class="mix-ing__bar" aria-hidden="true"><span></span></span>' +
        '</li>'
      );
    }).join('');
  };

  V.mixProfile = function (prof) {
    return V.PROFILE_KEYS.map(function (k) {
      var v = prof[k];
      return (
        '<li class="mix-bar" style="--v:' + (v / 10).toFixed(3) + '">' +
          '<span class="mix-bar__label">' + esc(t('profile.' + k)) + '</span>' +
          '<span class="mix-bar__val" aria-hidden="true"><b>' + V.formatNum(v) + '</b>/10</span>' +
          '<span class="sr-only">' + esc(t('a11y.outOf', { value: V.formatNum(v), max: 10 })) + '</span>' +
          '<span class="mix-bar__track" aria-hidden="true"><span></span></span>' +
        '</li>'
      );
    }).join('');
  };

  V.mixIdeas = function (a, b) {
    var out = '';
    [a, b].forEach(function (f) {
      var ideas = L(f.mixIdeas) || [];
      if (!ideas.length) return;
      out += '<div class="ideas__group"><h3 class="ideas__from">' + esc(t('mixer.ideasFrom', { name: f.name })) + '</h3><ul role="list">';
      ideas.forEach(function (idea) {
        var norm = normalize(idea);
        var other = V.flavors().filter(function (o) { return o !== f && norm.indexOf(normalize(o.name)) !== -1; })[0];
        if (other && (other === a || other === b) && (f === a || f === b)) other = null;
        out += '<li class="idea"><p>' + esc(idea) + '</p>' +
          (other ? '<a class="idea__try" href="' + esc(V.mixUrl(f, other, 50)) + '" data-a="' + f.id + '" data-b="' + other.id + '">' + icon('arrowRight') + esc(t('mixer.tryIdea')) + '</a>' : '') + '</li>';
      });
      out += '</ul></div>';
    });
    return out ? '<h2 class="mix__h">' + esc(t('mixer.ideasTitle')) + '</h2>' + out : '';
  };

  V.defaultMix = function () {
    var F = V.flavors();
    return { a: F[0], b: F[1] || F[0], ratio: 50 };
  };

  function pageMixer(crumbs) {
    var m = V.defaultMix();
    var a = m.a, b = m.b, r = m.ratio / 100;
    var ings = V.mergedIngredients(a, b, r);
    var prof = V.blendedProfile(a, b, r);
    var th = V.computeTheme(V.blendPalette(a, b, r), false);
    var picker =
      '<div class="picker" id="picker" role="dialog" aria-modal="false" aria-labelledby="picker-title" hidden>' +
        '<div class="picker__head"><h2 class="picker__title" id="picker-title">' + esc(t('mixer.pickerTitle')) + '</h2>' +
          '<button type="button" class="picker__close" aria-label="' + esc(t('mixer.pickerClose')) + '">' + icon('close') + '</button></div>' +
        '<div class="search search--small"><label class="sr-only" for="picker-search">' + esc(t('mixer.pickerSearch')) + '</label>' +
          '<span class="search__icon" aria-hidden="true">' + icon('search') + '</span>' +
          '<input class="search__input" id="picker-search" type="search" autocomplete="off" spellcheck="false" placeholder="' + esc(t('mixer.pickerSearch')) + '"></div>' +
        '<ul class="picker__list" role="list">' + V.flavors().map(function (f) {
          var ft = V.themeFor(f);
          var top = V.byIntensity(f)[0];
          return '<li><button type="button" class="pick-item" data-id="' + f.id + '" style="--pk-bg:' + ft.bg + ';--pk-text:' + ft.text + '">' +
            '<span class="pick-item__art" aria-hidden="true">' + MSP.illustrate(top.illustration, { color: top.color }) + '</span>' +
            '<span class="pick-item__txt"><span class="pick-item__brand">' + esc(f.brand) + '</span><span class="pick-item__name">' + esc(f.name) + '</span></span>' +
          '</button></li>';
        }).join('') + '</ul>' +
      '</div>';
    return {
      theme: th,
      html:
        '<section class="mixer" aria-labelledby="mixer-title" style="--ratio:' + r + '">' +
          crumbs +
          '<div class="container">' +
            '<header class="mixer__head">' +
              '<p class="eyebrow anim-in" style="--i:0"><span class="eyebrow__dot" aria-hidden="true"></span>' + esc(t('mixer.eyebrow')) + '</p>' +
              '<h1 class="phero__title anim-in" style="--i:1" id="mixer-title" tabindex="-1">' + esc(t('mixer.title')) + '</h1>' +
              '<p class="phero__lead anim-in" style="--i:2">' + esc(t('mixer.lead')) + '</p>' +
            '</header>' +
            '<div class="mixer__top">' +
              '<div class="mixer__slot" id="slot-a">' + V.mixSlot('a', a) + '</div>' +
              '<div class="mixer__stage" role="img" aria-label="' + esc(t('mixer.stageLabel', { a: a.name, b: b.name })) + '">' + V.hookahStage(th) + '</div>' +
              '<div class="mixer__slot" id="slot-b">' + V.mixSlot('b', b) + '</div>' +
            '</div>' +
            picker +
            '<div class="mixer__ratio">' +
              '<label class="mix__label" for="mix-ratio">' + esc(t('mixer.ratio')) + '</label>' +
              '<div class="mix__range">' +
                '<span class="mix__pct mix__pct--a"><b>' + m.ratio + '%</b> ' + esc(a.name) + '</span>' +
                '<input type="range" id="mix-ratio" class="range" min="20" max="80" step="5" value="' + m.ratio + '" aria-valuetext="' + esc(t('mixer.ratioText', { a: m.ratio, nameA: a.name, b: 100 - m.ratio, nameB: b.name })) + '">' +
                '<span class="mix__pct mix__pct--b"><b>' + (100 - m.ratio) + '%</b> ' + esc(b.name) + '</span>' +
              '</div>' +
            '</div>' +
            '<div class="mixer__result">' +
              '<h2 class="mix__name" aria-live="polite">' + esc(a.name + ' × ' + b.name) + '</h2>' +
              '<p class="mix__desc">' + esc(V.mixDescription(a, b, r, ings, prof)) + '</p>' +
              '<div class="mix__actions">' +
                '<button type="button" class="btn btn--primary" id="mix-surprise">' + icon('spark') + '<span>' + esc(t('mixer.surprise')) + '</span></button>' +
                '<button type="button" class="btn btn--ghost" id="mix-share">' + icon('link') + '<span>' + esc(t('share.copyLink')) + '</span></button>' +
                V.shareButton('mixer', '', 'btn--ghost') +
                '<a class="btn btn--ghost" id="mix-session" href="' + esc(V.sessionUrl([[a.id, m.ratio], [b.id, 100 - m.ratio]])) + '">' + icon('camera') + '<span>' + esc(t('session.cta')) + '</span></a>' +
                '<span class="mix__copied" id="mix-copied" aria-live="polite"></span>' +
              '</div>' +
            '</div>' +
            '<div class="mixer__grid">' +
              '<div class="mix__panel"><h2 class="mix__h">' + esc(t('mixer.ingredientsTitle')) + '</h2><ul class="mix__ings" role="list">' + V.mixIngredients(ings) + '</ul></div>' +
              '<div class="mix__panel"><h2 class="mix__h">' + esc(t('mixer.profileTitle')) + '</h2><ul class="mix__prof" role="list">' + V.mixProfile(prof) + '</ul></div>' +
            '</div>' +
            '<div class="ideas" id="mix-ideas">' + V.mixIdeas(a, b) + '</div>' +
            '<p class="mix__note" role="note">' + icon('alert') + '<span>' + esc(t('mixer.disclaimer')) + '</span></p>' +
          '</div>' +
        '</section>'
    };
  }

  /* ------------------------------------------------------------------ */
  /* Kviz                                                                */
  /* ------------------------------------------------------------------ */

  var QICONS = {
    'no-mint': '<path d="M14 36C14 20 22 12 36 12c0 14-8 24-22 24z"/><path d="M8 8l32 32"/>',
    leaf: '<path d="M14 36C14 20 22 12 36 12c0 14-8 24-22 24z"/><path d="M14 36l14-14"/>',
    leaves: '<path d="M10 38C10 24 16 16 28 16c0 12-6 20-18 22z"/><path d="M20 30C20 16 28 8 40 8c0 12-8 20-20 22z"/>',
    snow: '<path d="M24 6v36M8.4 15l31.2 18M8.4 33l31.2-18"/><path d="M19 9l5 4 5-4M19 39l5-4 5 4"/>',
    drop: '<path d="M24 6c8 10 12 17 12 23a12 12 0 0 1-24 0c0-6 4-13 12-23z"/>',
    wave: '<path d="M6 18c6-6 12 6 18 0s12 6 18 0M6 28c6-6 12 6 18 0s12 6 18 0M6 38c6-6 12 6 18 0s12 6 18 0"/>',
    balance: '<path d="M24 8v32M12 40h24M8 16h32"/><path d="M8 16l-4 10a6 6 0 0 0 8 0zM40 16l-4 10a6 6 0 0 0 8 0z"/>',
    fruit: '<circle cx="24" cy="28" r="13"/><path d="M24 15c0-5 3-8 7-9M24 15c-4-4-9-4-11-2 3 3 7 4 11 2z"/>',
    candy: '<ellipse cx="24" cy="24" rx="10" ry="8"/><path d="M14 24L5 17v14zM34 24l9-7v14z"/><path d="M20 18l4 12M25 17l4 12"/>',
    both: '<circle cx="18" cy="26" r="10"/><ellipse cx="32" cy="22" rx="8" ry="6"/>',
    'flame-1': '<path d="M24 40c-7 0-11-5-11-10 0-7 6-10 11-18 3 6 11 10 11 18 0 5-4 10-11 10z"/>',
    'flame-2': '<path d="M24 42c-8 0-13-5-13-12 0-8 7-12 12-22 4 8 13 12 13 22 0 7-5 12-12 12z"/><path d="M24 36c-3 0-5-2-5-5s3-5 5-9c2 4 5 6 5 9s-2 5-5 5z"/>',
    'flame-3': '<path d="M24 44c-9 0-15-6-15-14 0-10 9-14 14-26 5 10 16 14 16 26 0 8-6 14-15 14z"/><path d="M24 38c-4 0-6-3-6-6 0-4 4-6 6-11 3 5 7 7 7 11 0 3-3 6-7 6z"/>',
    sun: '<circle cx="24" cy="24" r="8"/><path d="M24 6v5M24 37v5M6 24h5M37 24h5M11 11l4 4M33 33l4 4M11 37l4-4M33 15l4-4"/>',
    moon: '<path d="M32 8a16 16 0 1 0 8 26 13 13 0 0 1-8-26z"/><path d="M12 10l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>',
    sofa: '<path d="M8 22v-6a4 4 0 0 1 4-4h24a4 4 0 0 1 4 4v6"/><path d="M6 22h36v10H6zM10 32v6M38 32v6"/><path d="M14 22v-4h20v4"/>',
    sprout: '<path d="M24 42V22"/><path d="M24 26c0-8-6-13-15-13 0 9 6 13 15 13z"/><path d="M24 22c0-7 5-12 14-12 0 8-5 12-14 12z"/><path d="M14 42h20"/>',
    cup: '<path d="M10 16h24v10a12 12 0 0 1-24 0z"/><path d="M34 19h3a5 5 0 0 1 0 10h-4"/><path d="M16 4c-2 3 2 5 0 8M23 4c-2 3 2 5 0 8"/><path d="M8 42h28"/>',
    crown: '<path d="M8 36l-2-20 10 8 8-14 8 14 10-8-2 20z"/><path d="M8 42h32"/>'
  };

  V.qicon = function (key) {
    return '<svg class="qicon" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (QICONS[key] || QICONS.drop) + '</svg>';
  };

  /**
   * Rezultat kviza: ponderisana udaljenost između željenih vrijednosti (iz odgovora)
   * i profila okusa, plus bonus za tagove. Ne zna ništa o pojedinačnim okusima.
   */
  V.scoreFlavors = function (answers) {
    var questions = root.QUIZ || [];
    // npr. početnik: preporučuju se samo okusi na svijetlom listu
    var onlyLeaf = '';
    answers.forEach(function (a) { if (a && a.onlyLeaf) onlyLeaf = a.onlyLeaf; });
    return V.flavors().filter(function (f) {
      return !onlyLeaf || V.leafOf(f) === onlyLeaf;
    }).map(function (f) {
      var sum = 0, wsum = 0, tagScore = 0, fits = [];
      questions.forEach(function (q, qi) {
        var a = answers[qi];
        if (!a) return;
        var w = q.weight || 1;
        var keys = Object.keys(a.target || {});
        var local = 0;
        keys.forEach(function (k) {
          var d = (a.target[k] - (f.profile[k] || 0)) / 10;
          sum += w * d * d;
          wsum += w;
          local += Math.abs(d);
        });
        var tagHit = 0;
        if (a.leafBonus && a.leafBonus[V.leafOf(f)]) { tagScore += a.leafBonus[V.leafOf(f)] * 0.04; tagHit += 1; }
        Object.keys(a.tags || {}).forEach(function (tag) {
          var tw = a.tags[tag];
          if ((f.tags || []).indexOf(tag) !== -1) { tagScore += tw * 0.035; tagHit += 1; }
          else tagScore -= tw * 0.012;
        });
        var fit = keys.length ? 1 - local / keys.length : (tagHit ? 1 : 0);
        var reason = L(a.reason);
        if (reason && (fit >= 0.78 || tagHit)) fits.push({ reason: reason, fit: fit + tagHit * 0.1, w: w });
      });
      var sim = wsum ? 1 - Math.sqrt(sum / wsum) : 0.5;
      var score = Math.max(0, Math.min(1, sim + tagScore));
      fits.sort(function (x, y) { return (y.fit * y.w) - (x.fit * x.w); });
      return { flavor: f, score: score, pct: Math.max(5, Math.min(99, Math.round(score * 100))), reasons: fits.slice(0, 2).map(function (x) { return x.reason; }) };
    }).sort(function (x, y) { return y.score - x.score; });
  };

  V.quizIntro = function () {
    return (
      '<div class="qintro">' +
        '<div class="qintro__icons" aria-hidden="true">' + V.qicon('leaves') + V.qicon('candy') + V.qicon('moon') + '</div>' +
        '<p class="qintro__text">' + esc(t('quiz.lead')) + '</p>' +
        '<button type="button" class="btn btn--primary" id="q-start">' + esc(t('quiz.start')) + icon('arrowRight') + '</button>' +
        '<noscript><p class="qintro__nojs">' + esc(t('quiz.noJs')) + ' <a href="' + V.url('home') + '#svi-okusi">' + esc(t('nav.allFlavors')) + '</a></p></noscript>' +
      '</div>'
    );
  };

  V.quizQuestion = function (qi, chosenId) {
    var Q = root.QUIZ || [];
    var q = Q[qi];
    return (
      '<form class="qform" id="qform" novalidate>' +
        '<fieldset class="qfield">' +
          '<legend class="qfield__legend"><span class="qfield__q" id="q-title" tabindex="-1">' + esc(L(q.question)) + '</span></legend>' +
          '<div class="qopts qopts--' + q.answers.length + '">' +
            q.answers.map(function (a, i) {
              var id = 'q' + qi + '-' + a.id;
              return '<div class="qopt-wrap" style="--i:' + i + '">' +
                '<input class="qopt__input sr-only" type="radio" name="q' + qi + '" id="' + id + '" value="' + a.id + '"' + (chosenId === a.id ? ' checked' : '') + '>' +
                '<label class="qopt" for="' + id + '">' + V.qicon(a.icon) + '<span class="qopt__label">' + esc(L(a.label)) + '</span></label></div>';
            }).join('') +
          '</div>' +
        '</fieldset>' +
        '<div class="qform__nav">' +
          '<button type="button" class="btn btn--ghost" id="q-back"' + (qi === 0 ? ' disabled' : '') + '>' + icon('arrowLeft') + '<span>' + esc(t('quiz.back')) + '</span></button>' +
          '<button type="submit" class="btn btn--primary" id="q-next"' + (chosenId ? '' : ' disabled') + '><span>' + esc(qi === Q.length - 1 ? t('quiz.seeResult') : t('quiz.next')) + '</span>' + icon('arrowRight') + '</button>' +
        '</div>' +
      '</form>'
    );
  };

  V.quizResult = function (answers) {
    var res = V.scoreFlavors(answers);
    var top = res[0];
    var alts = res.slice(1, 3);
    var f = top.flavor;
    var th = V.themeFor(f);
    var why = top.reasons.length ? t('quiz.reasonPrefix') + top.reasons.join(t('quiz.reasonJoin')) + '.' : '';
    var mixWith = alts[0] ? alts[0].flavor : null;
    var art = V.byIntensity(f).slice(0, 3).map(function (ing, i) {
      return '<span class="qres__ing" style="--i:' + i + '">' + MSP.illustrate(ing.illustration, { color: ing.color }) + '</span>';
    }).join('');
    return {
      top: f,
      html:
        '<div class="qres" style="--r-bg:' + th.bg + ';--r-text:' + th.text + ';--r-muted:' + th.muted + ';--r-accent:' + th.accentInk + ';--r-glow:' + th.surface2 + '">' +
          '<div class="qres__veil" aria-hidden="true"><span></span><span></span><span></span><span></span></div>' +
          '<div class="qres__art" aria-hidden="true">' + art + '</div>' +
          '<p class="qres__eyebrow">' + esc(t('quiz.resultEyebrow')) + '</p>' +
          '<h2 class="qres__name" id="q-title" tabindex="-1"><span class="qres__brand">' + esc(f.brand) + '</span> ' + esc(f.name) + '</h2>' +
          '<p class="qres__match">' + esc(t('quiz.match', { n: top.pct })) + '</p>' +
          (why ? '<p class="qres__why"><strong>' + esc(t('quiz.why')) + ':</strong> ' + esc(why) + '</p>' : '') +
          '<p class="qres__desc">' + esc(L(f.shortDescription)) + '</p>' +
          '<div class="qres__actions">' +
            '<a class="btn qres__btn qres__btn--main" href="' + V.flavorUrl(f) + '" data-veil="' + th.veil + '">' + esc(t('quiz.openFlavor')) + icon('arrowRight') + '</a>' +
            (mixWith ? '<a class="btn qres__btn" href="' + esc(V.mixUrl(f, mixWith, 60)) + '">' + esc(t('quiz.tryMixer')) + '</a>' : '') +
            '<button type="button" class="btn qres__btn" id="q-restart">' + esc(t('quiz.restart')) + '</button>' +
            V.shareButton('quiz', f.id, 'qres__btn').replace('data-share="quiz"', 'data-share="quiz" data-pct="' + top.pct + '"') +
          '</div>' +
        '</div>' +
        (alts.length ? '<div class="qalts"><h3 class="qalts__title">' + esc(t('quiz.alternatives')) + '</h3><ul role="list">' + alts.map(function (a) {
          var at = V.themeFor(a.flavor);
          return '<li><a class="qalt" href="' + V.flavorUrl(a.flavor) + '" data-veil="' + at.veil + '" style="--a-bg:' + at.bg + ';--a-text:' + at.text + ';--a-muted:' + at.muted + '">' +
            '<span class="qalt__name">' + esc(a.flavor.name) + '</span><span class="qalt__pct">' + esc(t('quiz.match', { n: a.pct })) + '</span></a></li>';
        }).join('') + '</ul></div>' : '')
    };
  };

  function pageQuiz(crumbs) {
    var hose = 'M10 20C120 4 200 36 320 20S520 4 640 20S860 36 990 20';
    return (
      pageHero({ id: 'quiz-title', eyebrow: t('quiz.eyebrow'), title: t('quiz.title'), lead: '', crumbs: crumbs }) +
      '<section class="quiz" style="--progress:0"><div class="container">' +
        '<div class="quiz__progress" aria-hidden="true"><svg class="hose-bar" viewBox="0 0 1000 40" preserveAspectRatio="none" focusable="false"><path class="hose-bar__track" d="' + hose + '" pathLength="1"/><path class="hose-bar__fill" d="' + hose + '" pathLength="1"/></svg></div>' +
        '<p class="quiz__count" aria-live="polite"></p>' +
        '<div class="quiz__box is-in" data-stage="intro">' + V.quizIntro() + '</div>' +
      '</div></section>'
    );
  }

  /* ------------------------------------------------------------------ */
  /* O nama                                                              */
  /* ------------------------------------------------------------------ */

  function pageAbout(crumbs, cfg) {
    var email = (cfg && cfg.AUTHOR_EMAIL) || '';
    var th = V.themeFor(null);
    var paras = L((root.ABOUT || {}).paragraphs) || [];
    return (
      '<section class="phero about-hero" aria-labelledby="about-title">' +
        crumbs +
        '<div class="container about-hero__inner">' +
          '<div class="about-hero__copy">' +
            '<p class="eyebrow anim-in" style="--i:0"><span class="eyebrow__dot" aria-hidden="true"></span>' + esc(t('about.eyebrow')) + '</p>' +
            '<h1 class="phero__title anim-in" style="--i:1" id="about-title" tabindex="-1">' + esc(t('about.title')) + '</h1>' +
            '<div class="prose about-prose">' + paras.map(function (p, i) { return '<p class="anim-in" style="--i:' + (i + 2) + '">' + esc(p) + '</p>'; }).join('') + '</div>' +
          '</div>' +
          '<div class="about-hero__stage">' + V.hookahStage(th) + '</div>' +
        '</div>' +
      '</section>' +
      '<section class="fsec" aria-labelledby="kontakt-title" id="kontakt"><div class="container">' +
        '<div class="contact" data-reveal>' +
          '<span class="contact__coal" aria-hidden="true">' + MSP.coal() + '</span>' +
          '<div class="contact__copy">' +
            '<h2 class="recommend__title" id="kontakt-title">' + esc(t('about.contactTitle')) + '</h2>' +
            '<p>' + esc(t('about.contactText')) + '</p>' +
            '<a class="btn btn--primary contact__btn" href="' + V.url('about') + '#kontakt" data-m="' + (email ? V.mailParts(email) : '') + '">' + icon('mail') + '<span>' + esc(t('about.contactCta')) + '</span></a>' +
            (email ? '<noscript><p class="contact__plain">' + esc(t('about.contactPlain', { email: V.mailPlain(email) })) + '</p></noscript>' : '') +
          '</div>' +
        '</div>' +
      '</div></section>'
    );
  }

  /* ------------------------------------------------------------------ */
  /* 404                                                                 */
  /* ------------------------------------------------------------------ */

  function pageNotFound() {
    var th = V.themeFor(null);
    return (
      '<section class="hero nf" aria-labelledby="nf-title">' +
        '<div class="container nf__inner">' +
          '<div class="nf__copy">' +
            '<p class="eyebrow anim-in" style="--i:0"><span class="eyebrow__dot" aria-hidden="true"></span>' + esc(t('notFound.eyebrow')) + '</p>' +
            '<h1 class="nf__title anim-in" style="--i:1" id="nf-title" tabindex="-1">' + esc(t('notFound.title')) + '</h1>' +
            '<p class="nf__text anim-in" style="--i:2">' + esc(t('notFound.text')) + '</p>' +
            searchForm('search-input', 'notFound.searchLabel', 'home.searchPlaceholder') +
            '<p class="nf__back anim-in" style="--i:6"><a class="btn btn--ghost" href="' + V.url('home') + '">' + icon('arrowLeft') + '<span>' + esc(t('notFound.cta')) + '</span></a></p>' +
          '</div>' +
          '<div class="nf__stage">' + V.hookahStage(th) + '</div>' +
        '</div>' +
      '</section>' +
      catalog('nf-catalog-title')
    );
  }

  /* ------------------------------------------------------------------ */
  /* Opis stranica (za build i za browser)                               */
  /* ------------------------------------------------------------------ */

  /** Putanja (breadcrumbs) za stranicu. */
  V.crumbItems = function (desc) {
    var home = { name: t('nav.home'), url: V.url('home') };
    switch (desc.page) {
      case 'flavor':
        var fb = V.brandOf(desc.flavor);
        return [home, { name: t('nav.flavors'), url: V.url('flavors') }]
          .concat(fb ? [{ name: fb.name, url: V.brandUrl(fb) }] : [])
          .concat([{ name: fb ? desc.flavor.name : desc.flavor.brand + ' ' + desc.flavor.name, url: V.flavorUrl(desc.flavor) }]);
      case 'term': return [home, { name: t('nav.glossary'), url: V.url('glossary') }, { name: L(desc.term.term), url: V.termUrl(desc.term) }];
      case 'chapter': return [home, { name: t('nav.history'), url: V.url('history') }, { name: L(desc.chapter.title), url: V.chapterUrl(desc.chapter) }];
      case 'article': return [home, { name: t('nav.articles'), url: V.url('articles') }, { name: L(desc.article.title), url: V.articleUrl(desc.article) }];
      case 'home': case 'notfound': return [home];
      case 'report': return [home, { name: t('forms.reportEyebrow'), url: V.url('report') }];
      case 'flavors': return [home, { name: t('nav.allFlavors'), url: V.url('flavors') }];
      case 'ingredient': return [home, { name: t('nav.allFlavors'), url: V.url('flavors') }, { name: L(desc.ingredient.h1), url: V.ingredientUrl(desc.ingredient) }];
      case 'collection': case 'comparePair': case 'recipe': return V.crumbsMore(desc, home);
      case 'creators': case 'creator': case 'cmix': return V.crumbsCreators(desc, home);
      case 'brand': return [home, { name: t('nav.brands'), url: V.url('brands') }, { name: desc.brand.name, url: V.brandUrl(desc.brand) }];
      case 'lounge': return [home, { name: t('nav.loungeInfo'), url: V.url('loungeInfo') }, { name: desc.lounge.name, url: V.url('lounge', desc.lounge.id) }];
      case 'bars': case 'barCity': return V.barsCrumbs(desc, home);
      default: return [home, { name: t('nav.' + desc.page), url: V.url(desc.page) }];
    }
  };

  /**
   * Kompletan sadržaj stranice za zadani opis.
   * desc: { page, lang, id?, flavor?, term? }
   * Vraća: { main, title, description, theme, mood, veil, crumbs }
   */
  V.page = function (desc, cfg) {
    var crumbItems = V.crumbItems(desc);
    var crumbs = V.breadcrumbs(crumbItems);
    var th = V.themeFor(null);
    var out = { crumbs: crumbItems, mood: '' };
    switch (desc.page) {
      case 'home':
        out.main = pageHome();
        out.title = t('meta.homeTitle');
        out.description = t('meta.homeDescription');
        break;
      case 'flavor':
        th = V.themeFor(desc.flavor);
        out.main = pageFlavor(desc.flavor, crumbs);
        // kad je jedini sastojak isti kao naziv ("Elderberry - elderberry"), naslov kaže šta stranica nudi
        var ingList = V.ingredientList(desc.flavor);
        var solo = (desc.flavor.ingredients || []).length < 2 && String(desc.flavor.name).toLowerCase().indexOf(ingList.toLowerCase()) !== -1;
        out.title = t(solo ? 'meta.flavorTitleSolo' : 'meta.flavorTitle', { brand: desc.flavor.brand, name: desc.flavor.name, ingredients: ingList });
        // kratak opis okusa + šta stranica nudi (jasnije u rezultatima pretrage)
        out.description = (L(desc.flavor.shortDescription) + ' ' + t('meta.flavorDescriptionMore')).trim();
        // duži jezici (npr. njemački): ako ne stane, ostaje samo kratak opis okusa
        if (out.description.length > 155) out.description = String(L(desc.flavor.shortDescription)).trim();
        // okus može imati svoj naslov i opis za pretragu (npr. i naziv sa pakovanja: "Lemon with Mint")
        if (desc.flavor.seo) {
          if (desc.flavor.seo.title) out.title = L(desc.flavor.seo.title);
          if (desc.flavor.seo.description) out.description = L(desc.flavor.seo.description);
        }
        out.mood = desc.flavor.mood || '';
        break;
      case 'mixer':
        var mx = pageMixer(crumbs);
        th = mx.theme;
        out.main = mx.html;
        out.title = t('meta.mixerTitle');
        out.description = t('meta.mixerDescription');
        break;
      case 'game':
        out.main = V.pageGame(crumbs);
        out.title = t('meta.gameTitle');
        out.description = t('meta.gameDescription');
        out.ogImage = '/og-game-' + MSP.lang + '.jpg';
        out.ogAlt = 'Shisha Drop: ' + t('nav.gameSub');
        break;
      case 'quiz':
        out.main = pageQuiz(crumbs);
        out.title = t('meta.quizTitle');
        out.description = t('meta.quizDescription');
        break;
      case 'guide':
        out.main = pageGuide(crumbs);
        out.title = t('meta.guideTitle', { n: V.guideSteps().length });
        out.description = t('meta.guideDescription');
        break;
      case 'glossary':
        out.main = pageGlossary(crumbs);
        out.title = t('meta.glossaryTitle');
        out.description = t('meta.glossaryDescription');
        break;
      case 'term':
        out.main = pageTerm(desc.term, crumbs);
        out.title = t('meta.glossaryTermTitle', { term: L(desc.term.term) });
        out.description = L(desc.term.short);
        break;
      case 'gear':
        out.main = pageGear(crumbs);
        out.title = t('meta.gearTitle');
        out.description = t('meta.gearDescription');
        break;
      case 'history':
        out.main = V.pageHistory(crumbs);
        out.title = t('meta.historyTitle');
        out.description = t('meta.historyDescription');
        out.ogImage = '/og-history.jpg';
        break;
      case 'chapter':
        out.main = V.pageChapter(desc.chapter, crumbs);
        out.title = t('meta.chapterTitle', { title: L(desc.chapter.title) });
        out.description = V.clipText(L(desc.chapter.lead));
        out.ogImage = '/og-history.jpg';
        break;
      case 'ingredient':
        out.main = V.pageIngredient(desc.ingredient, crumbs);
        var im = V.ingredientMeta(desc.ingredient);
        out.title = im.title;
        out.description = im.description;
        break;
      case 'articles':
        out.main = V.pageArticles(crumbs);
        out.title = t('meta.articlesTitle');
        out.description = t('meta.articlesDescription');
        break;
      case 'article':
        out.main = V.pageArticle(desc.article, crumbs);
        out.title = L(desc.article.metaTitle) + ' | MyShishapedia';
        out.description = L(desc.article.metaDescription);
        break;
      case 'about':
        out.main = pageAbout(crumbs, cfg);
        out.title = t('meta.aboutTitle');
        out.description = t('meta.aboutDescription');
        break;
      case 'lounge':
        out.main = V.pageLounge(desc);
        out.title = t('meta.loungeTitle', V.loungeNames(desc.lounge));
        out.description = t('meta.loungeDescription', V.loungeNames(desc.lounge));
        break;
      case 'studio':
        out.main = V.pageStudio(desc, crumbs);
        var stm = V.studioMeta();
        out.title = stm.title;
        out.description = stm.description;
        out.ogImage = '/studio/og.jpg';
        break;
      case 'advent':
        out.main = V.pageAdvent(desc, crumbs);
        var adm = V.adventMeta();
        out.title = adm.title;
        out.description = adm.description;
        out.ogImage = '/advent/og.jpg';
        break;
      case 'fmap':
        out.main = V.pageFlavorMap(desc, crumbs);
        var fmm = V.fmapMeta();
        out.title = fmm.title;
        out.description = fmm.description;
        break;
      case 'bars': case 'barCity':
        var bp = V.pageBarsAll(desc, crumbs);
        out.main = bp.main;
        out.title = bp.title;
        out.description = bp.description;
        break;
      case 'loungeInfo':
        out.main = V.pageLoungeInfo(crumbs);
        out.title = t('meta.loungeInfoTitle');
        out.description = t('meta.loungeInfoDescription');
        break;
      case 'privacy': case 'terms': case 'suggest': case 'report': case 'flavors': case 'search': case 'brands': case 'brand': case 'top':
      case 'shelf': case 'tips': case 'session': case 'journal': case 'offline':
        var extra = V.pageExtra(desc, crumbs, cfg);
        out.main = extra.main;
        out.title = extra.title;
        out.description = extra.description;
        if (extra.theme) th = extra.theme;
        break;
      case 'collections': case 'collection': case 'compare': case 'comparePair': case 'mixes': case 'recipe':
        var more = V.pageMore(desc, crumbs, cfg);
        th = more.theme || th;
        out.main = more.main;
        out.title = more.title;
        out.description = more.description;
        out.mood = more.mood || '';
        break;
      case 'creators': case 'creator': case 'cmix':
        var cr = V.pageCreators(desc, crumbs);
        out.main = cr.main;
        out.title = cr.title;
        out.description = cr.description;
        if (cr.ogImage) { out.ogImage = cr.ogImage; out.ogAlt = cr.title; }
        break;
      default:
        out.main = pageNotFound();
        out.title = t('meta.notFoundTitle');
        out.description = t('meta.notFoundDescription');
    }
    out.theme = th;
    out.veil = th.veil;
    return out;
  };

  /** Adrese iste stranice na oba jezika (za prekidač i hreflang). */
  V.alternates = function (desc) {
    var o = {};
    MSP.LANGS.forEach(function (l) {
      if (desc.page === 'flavor') o[l] = V.urlFor(l, 'flavor', desc.flavor.id);
      else if (desc.page === 'term') o[l] = V.urlFor(l, 'term', V.termSlug(desc.term, l));
      else if (desc.page === 'notfound') o[l] = V.urlFor(l, 'home');
      else if (desc.page === 'collection') o[l] = V.urlFor(l, 'collection', V.slugOf(desc.collection, l));
      else if (desc.page === 'comparePair') o[l] = V.urlFor(l, 'comparePair', desc.pair.slug);
      else if (desc.page === 'recipe') o[l] = V.urlFor(l, 'recipe', V.slugOf(desc.recipe, l));
      else if (desc.page === 'brand') o[l] = V.urlFor(l, 'brand', desc.brand.slug);
      else if (desc.page === 'chapter') o[l] = V.chapterUrl(desc.chapter, l);
      else if (desc.page === 'article') o[l] = V.articleUrl(desc.article, l);
      else if (desc.page === 'lounge') o[l] = V.urlFor(l, 'lounge', desc.lounge.id);
      else if (desc.page === 'barCity') o[l] = V.barCityUrl(desc.city, l);
      else if (desc.page === 'ingredient') o[l] = V.ingredientUrl(desc.ingredient, l);
      else if (desc.page === 'creator') o[l] = V.creatorUrl(desc.creator, l);
      else if (desc.page === 'cmix') o[l] = V.creatorMixUrl(desc.mix, l);
      else o[l] = V.urlFor(l, desc.page);
    });
    return o;
  };
})(typeof window !== 'undefined' ? window : globalThis);
