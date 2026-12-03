/*
 * MyShishapedia - adventski kalendar nargile: stranica (HTML koji pravi build.mjs).
 *
 *   /bs/adventski-kalendar/   24 prozorčića od 1. do 24. decembra. Iza svakog je jedan zimski okus ili miks iz baze
 *                             (prava kartica okusa ili recepta, ista kao na ostatku sajta).
 *
 * Bez JS-a su svi prozorčići otvoreni (sav sadržaj je u HTML-u). js/advent.js po datumu u Sarajevu zaključa buduće dane,
 * današnji prozorčić zasvijetli, a otvorene dane pamti u localStorage (samo na tom uređaju).
 * Ovisi o: views.js (V), views-more.js (V.recipeCard, V.recipeById).
 */
(function (root) {
  'use strict';

  var MSP = root.MSP;
  var V = MSP.V;
  var esc = V.esc;

  var SEGS = { bs: 'adventski-kalendar', en: 'advent-calendar', de: 'adventskalender', ru: 'advent-kalendar' };
  Object.keys(SEGS).forEach(function (l) { if (V.SEG[l]) V.SEG[l].advent = SEGS[l]; });

  // Dan -> okus (f) ili miks (m). Samo id-jevi koji postoje u data/flavors.js i data/mixes.js (build provjerava).
  var DAYS = [
    { f: 'social-smoke-chai-latte' }, { f: 'adalya-ice-bonbon' }, { m: 'cookies-and-cream' },
    { f: 'musthave-cinnamon-roll' }, { f: 'adalya-blue-ice' }, { m: 'polar-candy' },
    { f: 'tangiers-horchata' }, { f: 'musthave-honey-holls' }, { m: 'midnight-honey' },
    { f: 'musthave-masala-tea' }, { f: 'social-smoke-absolute-zero' }, { m: 'banana-toffee' },
    { f: 'musthave-cacao' }, { f: 'social-smoke-french-vanilla' }, { m: 'forest-frost' },
    { f: 'social-smoke-dulce-de-leche' }, { f: 'al-fakher-gum-cinnamon' }, { m: 'kashmir-garden' },
    { f: 'fumari-spiced-chai' }, { f: 'musthave-charlotte-pie' }, { m: 'grandmas-apple-pie' },
    { f: 'fumari-mint-chocolate-chill' }, { f: 'musthave-mulled-wine' }, { m: 'winter-spell' }
  ];
  V.adventDays = function () { return DAYS; };

  var TX = {
    bs: {
      eyebrow: 'Decembar · 24 prozorčića',
      h1: 'Adventski kalendar nargile',
      lead: 'Od 1. do 24. decembra iza svakog prozorčića čeka jedan zimski okus ili miks: začini, krema, čokolada i led. Vrati se svaki dan, današnji prozorčić svijetli.',
      flavor: 'Okus', mix: 'Miks', day: 'Dan', door: 'Prozorčić {d}',
      locked: 'Otvara se {d}. decembra', lockedShort: '{d}. dec.', open: 'Otvori', today: 'Danas',
      promoT: 'Danas se otvara prozorčić {d}', promoText: 'Svaki dan u decembru jedan zimski okus ili miks iza vrata. Otvori današnji.', todayCard: 'Današnji prozorčić', todayGo: 'Otvori danas', allOpen: 'Svi prozorčići su otvoreni', browse: 'Pogledaj kalendar', of24: 'od 24',
      statusToday: 'Danas je otvoren prozorčić {d}.', statusNext: 'Sljedeći za {t}',
      statusDone: 'Svih 24 prozorčića je otvoreno. Sretni praznici i ugodne sesije!',
      statusBefore: 'Kalendar počinje 1. decembra. Do tada su svi prozorčići otvoreni za pregled.',
      share: 'Podijeli današnji', copied: 'Link je kopiran.', shareText: 'Adventski kalendar nargile: danas je otvoren prozorčić {d}.',
      howTitle: 'Kako radi',
      how: [
        { t: 'Jedan prozorčić dnevno', d: 'U ponoć po vremenu u Sarajevu otključa se novi dan. Prošli dani ostaju otvoreni.' },
        { t: 'Pravi okusi i miksevi', d: 'Iza svakog prozorčića je kartica iz baze: sastav okusa ili recept s omjerima, s linkom na cijelu stranicu.' },
        { t: 'Pamti šta si otvorio', d: 'Otvoreni prozorčići ostaju otvoreni na ovom uređaju. Nema prijave ni računa.' }
      ],
      faq: [
        { q: 'Kada se otvara novi prozorčić?', a: 'Svaki dan u ponoć po vremenu u Sarajevu (CET), od 1. do 24. decembra.' },
        { q: 'Mogu li otvoriti prozorčiće koje sam propustio?', a: 'Da. Svi dani do današnjeg su otključani, pa ih možeš otvoriti bilo kada.' },
        { q: 'Kako su birani okusi?', a: 'Izabrali smo okuse i mikseve iz naše baze koji pašu uz zimu: začini, čaj, krema, čokolada, kakao i ledeni okusi, od više različitih brendova.' }
      ],
      metaTitle: 'Adventski kalendar nargile: 24 zimska okusa i miksa',
      metaDesc: 'Svaki dan od 1. do 24. decembra novi zimski okus ili miks za nargilu: chai, cimet, kakao, kuhano vino i ledeni okusi. Otvori današnji prozorčić.'
    },
    en: {
      eyebrow: 'December · 24 doors',
      h1: 'Hookah advent calendar',
      lead: 'From December 1 to 24, a winter flavor or mix waits behind every door: spice, cream, chocolate and ice. Come back every day, today’s door is glowing.',
      flavor: 'Flavor', mix: 'Mix', day: 'Day', door: 'Door {d}',
      locked: 'Opens December {d}', lockedShort: 'Dec {d}', open: 'Open', today: 'Today',
      promoT: 'Door {d} opens today', promoText: 'Every day in December, a winter flavor or mix waits behind a door. Open today\u2019s.', todayCard: 'Today\u2019s door', todayGo: 'Open today', allOpen: 'Every door is open', browse: 'Browse the calendar', of24: 'of 24',
      statusToday: 'Door {d} is open today.', statusNext: 'Next one in {t}',
      statusDone: 'All 24 doors are open. Happy holidays and enjoy your sessions!',
      statusBefore: 'The calendar starts on December 1. Until then, every door is open to browse.',
      share: 'Share today’s door', copied: 'Link copied.', shareText: 'Hookah advent calendar: door {d} is open today.',
      howTitle: 'How it works',
      how: [
        { t: 'One door a day', d: 'A new day unlocks at midnight, Sarajevo time. Past days stay open.' },
        { t: 'Real flavors and mixes', d: 'Every door hides a card from our database: a flavor breakdown or a recipe with ratios, linked to its full page.' },
        { t: 'Remembers what you opened', d: 'Doors you open stay open on this device. No sign-up, no account.' }
      ],
      faq: [
        { q: 'When does a new door open?', a: 'Every day at midnight Sarajevo time (CET), from December 1 to 24.' },
        { q: 'Can I open doors I missed?', a: 'Yes. Every day up to today is unlocked, so you can open them any time.' },
        { q: 'How were the flavors picked?', a: 'We picked flavors and mixes from our database that suit winter: spice, tea, cream, chocolate, cocoa and icy flavors, from several different brands.' }
      ],
      metaTitle: 'Hookah advent calendar: 24 winter flavors and mixes',
      metaDesc: 'A new winter hookah flavor or mix every day from December 1 to 24: chai, cinnamon, cocoa, mulled wine and icy flavors. Open today’s door.'
    },
    de: {
      eyebrow: 'Dezember · 24 Türchen',
      h1: 'Shisha-Adventskalender',
      lead: 'Vom 1. bis 24. Dezember wartet hinter jedem Türchen ein Winter-Geschmack oder Mix: Gewürze, Sahne, Schokolade und Eis. Komm jeden Tag wieder, das heutige Türchen leuchtet.',
      flavor: 'Geschmack', mix: 'Mix', day: 'Tag', door: 'Türchen {d}',
      locked: 'Öffnet am {d}. Dezember', lockedShort: '{d}. Dez.', open: 'Öffnen', today: 'Heute',
      promoT: 'Heute öffnet Türchen {d}', promoText: 'Jeden Tag im Dezember wartet ein Winter-Geschmack oder Mix hinter einem Türchen.', todayCard: 'Heutiges Türchen', todayGo: 'Heute öffnen', allOpen: 'Alle Türchen sind offen', browse: 'Zum Kalender', of24: 'von 24',
      statusToday: 'Heute ist Türchen {d} offen.', statusNext: 'Das nächste in {t}',
      statusDone: 'Alle 24 Türchen sind offen. Frohe Feiertage und schöne Sessions!',
      statusBefore: 'Der Kalender startet am 1. Dezember. Bis dahin sind alle Türchen zum Stöbern offen.',
      share: 'Heutiges Türchen teilen', copied: 'Link kopiert.', shareText: 'Shisha-Adventskalender: Heute ist Türchen {d} offen.',
      howTitle: 'So funktioniert es',
      how: [
        { t: 'Ein Türchen pro Tag', d: 'Um Mitternacht (Zeit in Sarajevo) wird ein neuer Tag freigeschaltet. Vergangene Tage bleiben offen.' },
        { t: 'Echte Sorten und Mixe', d: 'Hinter jedem Türchen steckt eine Karte aus unserer Datenbank: Zutaten einer Sorte oder ein Rezept mit Anteilen, mit Link zur ganzen Seite.' },
        { t: 'Merkt sich, was du geöffnet hast', d: 'Geöffnete Türchen bleiben auf diesem Gerät offen. Ohne Anmeldung, ohne Konto.' }
      ],
      faq: [
        { q: 'Wann öffnet ein neues Türchen?', a: 'Jeden Tag um Mitternacht nach Sarajevo-Zeit (MEZ), vom 1. bis 24. Dezember.' },
        { q: 'Kann ich verpasste Türchen öffnen?', a: 'Ja. Alle Tage bis heute sind freigeschaltet, du kannst sie jederzeit öffnen.' },
        { q: 'Wie wurden die Sorten ausgewählt?', a: 'Wir haben Sorten und Mixe aus unserer Datenbank gewählt, die zum Winter passen: Gewürze, Tee, Sahne, Schokolade, Kakao und Eis, von mehreren Marken.' }
      ],
      metaTitle: 'Shisha-Adventskalender: 24 Winter-Sorten und Mixe',
      metaDesc: 'Jeden Tag vom 1. bis 24. Dezember eine neue Winter-Shisha-Sorte oder ein Mix: Chai, Zimt, Kakao, Glühwein und Eis. Öffne das heutige Türchen.'
    },
    ru: {
      eyebrow: 'Декабрь · 24 окошка',
      h1: 'Адвент-календарь кальянщика',
      lead: 'С 1 по 24 декабря за каждым окошком ждёт зимний вкус или микс: специи, сливки, шоколад и холодок. Заходи каждый день, сегодняшнее окошко светится.',
      flavor: 'Вкус', mix: 'Микс', day: 'День', door: 'Окошко {d}',
      locked: 'Откроется {d} декабря', lockedShort: '{d} дек.', open: 'Открыть', today: 'Сегодня',
      promoT: 'Сегодня открывается окошко {d}', promoText: 'Каждый день декабря за окошком ждёт зимний вкус или микс.', todayCard: 'Окошко дня', todayGo: 'Открыть сегодня', allOpen: 'Все окошки открыты', browse: 'Смотреть календарь', of24: 'из 24',
      statusToday: 'Сегодня открыто окошко {d}.', statusNext: 'Следующее через {t}',
      statusDone: 'Все 24 окошка открыты. С праздниками и приятных сессий!',
      statusBefore: 'Календарь начнётся 1 декабря. До тех пор все окошки открыты для просмотра.',
      share: 'Поделиться сегодняшним', copied: 'Ссылка скопирована.', shareText: 'Адвент-календарь кальянщика: сегодня открыто окошко {d}.',
      howTitle: 'Как это работает',
      how: [
        { t: 'Одно окошко в день', d: 'Новый день открывается в полночь по времени Сараево. Прошедшие дни остаются открытыми.' },
        { t: 'Настоящие вкусы и миксы', d: 'За каждым окошком карточка из нашей базы: состав вкуса или рецепт с пропорциями и ссылка на полную страницу.' },
        { t: 'Помнит, что ты открыл', d: 'Открытые окошки остаются открытыми на этом устройстве. Без регистрации и аккаунта.' }
      ],
      faq: [
        { q: 'Когда открывается новое окошко?', a: 'Каждый день в полночь по времени Сараево (CET), с 1 по 24 декабря.' },
        { q: 'Можно открыть пропущенные окошки?', a: 'Да. Все дни до сегодняшнего открыты, их можно открыть в любое время.' },
        { q: 'Как выбирали вкусы?', a: 'Мы выбрали из нашей базы вкусы и миксы, которые подходят зиме: специи, чай, сливки, шоколад, какао и холодок, от разных брендов.' }
      ],
      metaTitle: 'Адвент-календарь кальянщика: 24 зимних вкуса и микса',
      metaDesc: 'Каждый день с 1 по 24 декабря новый зимний вкус или микс для кальяна: чай, корица, какао, глинтвейн и холодок. Открой сегодняшнее окошко.'
    }
  };
  /** Traka na početnoj: skrivena u HTML-u, js/app.js je pokaže samo u decembru i upiše današnji dan. */
  V.adventPromo = function () {
    var d = V.adventTx();
    return '<section class="advpromo" id="advpromo" hidden aria-labelledby="advpromo-title" data-t-today="' + esc(d.promoT) + '" data-t-done="' + esc(d.allOpen) + '" data-t-go="' + esc(d.todayGo) + '" data-t-browse="' + esc(d.browse) + '">' +
      '<div class="container"><a class="advpromo__card" href="' + V.url('advent') + '">' +
        snowCap(26, 200, 'advpromo__snow--s') + snowCap(27, 620, 'advpromo__snow--l') +
        '<span class="advpromo__art" aria-hidden="true"><i class="advpromo__d advpromo__d--a"></i><i class="advpromo__d advpromo__d--b"><b>1</b></i><i class="advpromo__d advpromo__d--c"></i></span>' +
        '<span class="advpromo__body">' +
          '<span class="eyebrow"><span class="eyebrow__dot" aria-hidden="true"></span>' + esc(MSP.t ? MSP.t('nav.advent') : d.h1) + '</span>' +
          '<span class="advpromo__title" id="advpromo-title">' + esc(fill(d.promoT, 1)) + '</span>' +
          '<span class="advpromo__text">' + esc(d.promoText) + '</span>' +
          '<span class="btn btn--primary advpromo__cta">' + ic('gift') + '<span>' + esc(d.todayGo) + '</span></span>' +
        '</span>' +
      '</a></div></section>';
  };

  V.adventTx = function (lang) { return TX[lang || MSP.lang] || TX.en; };

  function fill(s, d) { return String(s).replace('{d}', d); }

  /** Snježna kapa za vrata: nepravilni grumeni, kapi preko ivice i par ledenica. Isti oblik za isti dan. */
  function snowCap(n, W, cls) {
    W = W || 200;
    var seed = n * 7919 + 13;
    var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var x = 0, top = 'M0 31 C0 25 3 22 7 21';
    x = 7;
    while (x < W - 7) {
      var w = 14 + rnd() * 16, nx = Math.min(W - 7, x + w), h = 9 + rnd() * 11;
      top += ' Q' + ((x + nx) / 2).toFixed(1) + ' ' + (21 - h).toFixed(1) + ' ' + nx.toFixed(1) + ' ' + (19 + rnd() * 4).toFixed(1);
      x = nx;
    }
    top += ' C' + (W - 3) + ' 22 ' + W + ' 25 ' + W + ' 31';
    var bot = '', bx = W;
    while (bx > 0) {
      var st = 9 + rnd() * 16, nbx = Math.max(0, bx - st), drip = rnd() < 0.3 ? 6 + rnd() * 7 : 1 + rnd() * 3;
      bot += ' Q' + ((bx + nbx) / 2).toFixed(1) + ' ' + (32 + drip).toFixed(1) + ' ' + nbx.toFixed(1) + ' ' + (31 + rnd() * 1.5).toFixed(1);
      bx = nbx;
    }
    var ice = '', ix = 14 + rnd() * 10;
    while (ix < W - 12) {
      var iw = 3 + rnd() * 3, il = 6 + rnd() * 12;
      ice += '<path d="M' + ix.toFixed(1) + ' 32L' + (ix + iw).toFixed(1) + ' 32L' + (ix + iw * 0.45).toFixed(1) + ' ' + (32 + il).toFixed(1) + 'Z"/>';
      ix += 16 + rnd() * 26;
    }
    return '<svg class="adv-door__snow' + (cls ? ' ' + cls : '') + '" viewBox="0 0 ' + W + ' 48" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
      '<g class="adv-ice">' + ice + '</g><path class="adv-cap" d="' + top + bot + 'Z"/>' +
      '<path class="adv-cap-hi" d="M10 22 Q' + (W * 0.3) + ' 14 ' + (W / 2) + ' 15 T' + (W - 10) + ' 21" /></svg>';
  }

  var IC = {
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4"/><path d="m15.4 6.5-6.8 4"/>',
    snow: '<path d="M12 2v20"/><path d="m4.9 6 14.2 12"/><path d="m4.9 18 14.2-12"/><path d="m9 4 3 2 3-2"/><path d="m9 20 3-2 3 2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>'
  };
  function ic(name) { return '<svg class="adv-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (IC[name] || '') + '</svg>'; }

  /** Sadržaj iza prozorčića: prava kartica okusa ili recepta. */
  function inside(day) {
    if (day.f) { var f = V.flavorById(day.f); return f ? V.card(f, 'h3') : ''; }
    var m = V.recipeById ? V.recipeById(day.m) : null;
    return m ? V.recipeCard(m, 'h3', 0) : '';
  }
  function dayName(day) {
    if (day.f) { var f = V.flavorById(day.f); return f ? f.brand + ' ' + f.name : ''; }
    var m = V.recipeById ? V.recipeById(day.m) : null;
    return m ? MSP.L(m.name) : '';
  }

  V.pageAdvent = function (desc, crumbs) {
    var d = V.adventTx();
    var doors = DAYS.map(function (day, i) {
      var n = i + 1, kind = day.f ? d.flavor : d.mix;
      return '<li class="adv-day" data-day="' + n + '" id="day-' + n + '" style="--i:' + (i % 4) + '">' +
        '<p class="adv-day__label"><span>' + esc(d.day) + ' ' + n + '</span><span class="adv-day__kind">' + esc(kind) + '</span></p>' +
        '<div class="adv-day__box">' +
          '<div class="adv-day__in">' + inside(day) + '</div>' +
          '<button type="button" class="adv-door" data-door="' + n + '" aria-expanded="false" aria-label="' + esc(fill(d.door, n)) + '">' +
            '<span class="adv-door__leaf">' +
              snowCap(n) +
              '<span class="adv-door__n">' + n + '</span>' +
              '<span class="adv-door__cta"><span class="adv-door__open">' + ic('gift') + esc(d.open) + '</span>' +
                '<span class="adv-door__lock" title="' + esc(fill(d.locked, n)) + '">' + ic('lock') + '<span>' + esc(fill(d.lockedShort, n)) + '</span></span></span>' +
              '<span class="adv-door__today">' + esc(d.today) + '</span>' +
            '</span>' +
          '</button>' +
        '</div>' +
      '</li>';
    }).join('');
    var data = ['locked', 'statusToday', 'statusNext', 'statusDone', 'statusBefore', 'copied', 'shareText'].map(function (k) {
      return ' data-t-' + k.toLowerCase() + '="' + esc(d[k]) + '"';
    }).join('');
    return (
      '<div class="adv" id="adv"' + data + '>' +
        '<div class="adv-sky" aria-hidden="true"><span class="adv-flakes"></span><span class="adv-flakes adv-flakes--2"></span></div>' +
        '<section class="adv-hero" aria-labelledby="adv-h1"><div class="container adv-hero__grid">' +
          '<div class="adv-hero__text">' +
            '<p class="eyebrow"><span class="eyebrow__dot" aria-hidden="true"></span>' + esc(d.eyebrow) + '</p>' +
            '<h1 class="adv-hero__h" id="adv-h1">' + esc(d.h1) + '</h1>' +
            '<p class="adv-hero__lead">' + esc(d.lead) + '</p>' +
          '</div>' +
          '<aside class="adv-today" aria-label="' + esc(d.todayCard) + '">' +
            snowCap(25) +
            '<p class="adv-today__k">' + esc(d.todayCard) + '</p>' +
            '<p class="adv-today__n"><b id="adv-tn">24</b><span>' + esc(d.of24) + '</span></p>' +
            '<p class="adv-today__s" id="adv-status" role="status" aria-live="polite">' + ic('snow') + '<span>' + esc(d.statusBefore) + '</span></p>' +
            '<p class="adv-today__next" id="adv-next" hidden>' + ic('clock') + '<span></span></p>' +
            '<div class="adv-today__go">' +
              '<a class="btn btn--primary adv-go" id="adv-go" href="#day-1" data-open="' + esc(d.todayGo) + '" data-browse="' + esc(d.browse) + '">' + ic('gift') + '<span>' + esc(d.browse) + '</span></a>' +
              '<button type="button" class="adv-share" id="adv-share" hidden aria-label="' + esc(d.share) + '" title="' + esc(d.share) + '">' + ic('share') + '</button>' +
            '</div>' +
          '</aside>' +
        '</div></section>' +
        '<section class="fsec adv-cal" aria-labelledby="adv-h1"><div class="container">' +
          crumbs +
          '<ol class="adv-grid" role="list">' + doors + '</ol>' +
        '</div></section>' +
        '<section class="fsec adv-how" aria-labelledby="adv-how-h"><div class="container">' +
          '<h2 class="adv-how__h" id="adv-how-h">' + esc(d.howTitle) + '</h2>' +
          '<ul class="adv-how__list" role="list">' + d.how.map(function (s, i) {
            return '<li class="adv-how__it"><span class="adv-how__ic">' + ic(['gift', 'heart', 'lock'][i]) + '</span><h3>' + esc(s.t) + '</h3><p>' + esc(s.d) + '</p></li>';
          }).join('') + '</ul>' +
        '</div></section>' +
        V.faqSection(d.faq, 'adv-faq') +
      '</div>'
    );
  };

  V.adventMeta = function () {
    var d = V.adventTx();
    return { title: d.metaTitle, description: V.clipText(d.metaDesc, 155) };
  };

  /** Za provjeru u build.mjs: svi id-jevi postoje. */
  V.adventCheck = function () {
    var errors = [];
    DAYS.forEach(function (day, i) {
      if (day.f && !V.flavorById(day.f)) errors.push('advent dan ' + (i + 1) + ': nema okusa ' + day.f);
      if (day.m && !(V.recipeById && V.recipeById(day.m))) errors.push('advent dan ' + (i + 1) + ': nema miksa ' + day.m);
      if (!dayName(day)) errors.push('advent dan ' + (i + 1) + ': prazan naziv');
    });
    if (DAYS.length !== 24) errors.push('advent: treba 24 dana, ima ' + DAYS.length);
    return errors;
  };
})(typeof window !== 'undefined' ? window : globalThis);
