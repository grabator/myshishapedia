/*
 * MyShishapedia - adventski kalendar u browseru.
 *
 * Datum se računa po vremenu u Sarajevu (Europe/Sarajevo), isto za sve posjetioce.
 *   decembar 1-24: dani do danas su otključani, današnji svijetli, budući su zaključani; odbrojavanje do ponoći
 *   decembar 25-31: svih 24 je otvoreno
 *   januar-novembar: svi prozorčići su otvoreni za pregled (kalendar čeka sljedeći decembar)
 * Otvoreni prozorčići se pamte u localStorage (samo na ovom uređaju; ako je zabranjen, kalendar i dalje radi).
 */
(function () {
  'use strict';

  var root = document.getElementById('adv');
  if (!root) return;
  var TZ = 'Europe/Sarajevo';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var days = Array.prototype.slice.call(root.querySelectorAll('.adv-day'));
  var tx = function (k) { return root.getAttribute('data-t-' + k) || ''; };

  function nowParts() {
    var p = {};
    try {
      new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    } catch (e) {
      var d = new Date(); p = { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes(), second: d.getSeconds() };
    }
    return p;
  }

  var KEY = 'msp-advent-' + nowParts().year;
  function loadOpened() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function saveOpened(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* privatni prozor */ } }
  var opened = loadOpened();

  var state = { mode: 'archive', unlocked: 24, today: 0 };
  function computeState() {
    var p = nowParts();
    if (p.month === 12 && p.day <= 24) return { mode: 'live', unlocked: p.day, today: p.day };
    if (p.month === 12) return { mode: 'done', unlocked: 24, today: 0 };
    return { mode: 'archive', unlocked: 24, today: 0 };
  }

  function setText(el, s) { var sp = el && el.querySelector('span'); if (sp) sp.textContent = s; }

  function render() {
    state = computeState();
    root.setAttribute('data-mode', state.mode);
    days.forEach(function (li) {
      var n = +li.getAttribute('data-day');
      var btn = li.querySelector('.adv-door');
      var isOpen = state.mode !== 'live' || opened.indexOf(n) !== -1;
      var locked = n > state.unlocked;
      li.classList.toggle('is-locked', locked);
      li.classList.toggle('is-today', n === state.today);
      li.classList.toggle('is-ready', !locked && !isOpen);
      li.classList.toggle('is-open', !locked && isOpen);
      btn.setAttribute('aria-expanded', String(!locked && isOpen));
      btn.setAttribute('aria-disabled', String(locked));
      btn.tabIndex = (!locked && isOpen) ? -1 : 0;
      // sadržaj zaključanog ili zatvorenog dana nije dostupan tastaturi ni čitaču ekrana
      var inner = li.querySelector('.adv-day__in');
      if (!locked && isOpen) inner.removeAttribute('inert'); else inner.setAttribute('inert', '');
    });
    var status = document.getElementById('adv-status');
    var next = document.getElementById('adv-next');
    var share = document.getElementById('adv-share');
    var tn = document.getElementById('adv-tn');
    var go = document.getElementById('adv-go');
    if (tn) tn.textContent = state.mode === 'live' ? state.today : 24;
    if (go) {
      var live = state.mode === 'live';
      setText(go, go.getAttribute(live ? 'data-open' : 'data-browse'));
      go.setAttribute('href', '#day-' + (live ? state.today : 1));
    }
    if (state.mode === 'live') {
      setText(status, tx('statustoday').replace('{d}', state.today));
      next.hidden = state.today >= 24;
      share.hidden = false;
    } else {
      setText(status, state.mode === 'done' ? tx('statusdone') : tx('statusbefore'));
      next.hidden = true;
      share.hidden = true;
    }
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function tick() {
    if (state.mode !== 'live') return;
    var p = nowParts();
    var left = 86400 - (p.hour * 3600 + p.minute * 60 + p.second);
    if (left <= 0 || computeState().today !== state.today) { render(); return; }
    var h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60), s = left % 60;
    setText(document.getElementById('adv-next'), tx('statusnext').replace('{t}', pad(h) + ':' + pad(m) + ':' + pad(s)));
  }

  function burst(li) {
    if (reduced) return;
    var box = li.querySelector('.adv-day__box');
    for (var i = 0; i < 14; i++) {
      var f = document.createElement('i');
      f.className = 'adv-burst';
      var a = Math.random() * Math.PI * 2, r = 40 + Math.random() * 70;
      f.style.setProperty('--dx', (Math.cos(a) * r).toFixed(0) + 'px');
      f.style.setProperty('--dy', (Math.sin(a) * r - 30).toFixed(0) + 'px');
      f.style.setProperty('--s', (0.5 + Math.random() * 0.9).toFixed(2));
      f.style.left = '50%'; f.style.top = '40%';
      box.appendChild(f);
      setTimeout(function (el) { el.remove(); }, 1100, f);
    }
  }

  function openDoor(li) {
    var n = +li.getAttribute('data-day');
    if (opened.indexOf(n) === -1) { opened.push(n); saveOpened(opened); }
    li.classList.add('is-opening');
    burst(li);
    setTimeout(function () {
      li.classList.remove('is-opening');
      render();
      var link = li.querySelector('.adv-day__in a');
      if (link) link.focus({ preventScroll: true });
    }, reduced ? 0 : 720);
  }

  root.addEventListener('click', function (e) {
    var btn = e.target.closest('.adv-door');
    if (!btn) return;
    var li = btn.closest('.adv-day');
    if (li.classList.contains('is-locked')) {
      li.classList.remove('is-shake'); void li.offsetWidth; li.classList.add('is-shake');
      return;
    }
    if (li.classList.contains('is-ready')) openDoor(li);
  });

  var goBtn = document.getElementById('adv-go');
  if (goBtn) goBtn.addEventListener('click', function (e) {
    var n = state.mode === 'live' ? state.today : 1;
    var li = document.getElementById('day-' + n);
    if (!li) return;
    e.preventDefault();
    li.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    if (li.classList.contains('is-ready')) setTimeout(function () { openDoor(li); }, reduced ? 0 : 520);
    else { var f = li.querySelector('.adv-day__in a, .adv-door'); if (f) f.focus({ preventScroll: true }); }
  });

  document.getElementById('adv-share').addEventListener('click', function () {
    var url = location.origin + location.pathname + '#day-' + state.today;
    var text = tx('sharetext').replace('{d}', state.today);
    if (navigator.share) { navigator.share({ title: document.title, text: text, url: url }).catch(function () {}); return; }
    var done = function () { setText(document.getElementById('adv-status'), tx('copied')); setTimeout(render, 2200); };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () {});
  });

  root.setAttribute('data-js', '');
  render();
  tick();
  setInterval(tick, 1000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { render(); tick(); } });

  // link na određeni dan (#day-5): pomjeri do njega
  var m = /^#day-(\d{1,2})$/.exec(location.hash);
  if (m) { var t = document.getElementById('day-' + m[1]); if (t) setTimeout(function () { t.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' }); }, 300); }
})();
