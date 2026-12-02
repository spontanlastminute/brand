(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var T0 = Date.now();
  var H = 3600 * 1000, M = 60000;

  /* ---------- date exemplu ---------- */
  var cabins = {
    1: { id: 1, title: 'Cabana exemplu 1', photo: 'p1', night: 'joi, 3 dec', full: 'joi, 3 dec 2026', checkin: 'joi, 3 dec', checkout: 'vineri, 4 dec', buy: 550, end: T0 + 18 * H + 24 * M,
         bids: [{ n: 'Ofertant 3', a: 420, t: T0 }, { n: 'Ofertant 1', a: 400, t: T0 - 12 * M }, { n: 'Ofertant 2', a: 390, t: T0 - 40 * M }] },
    2: { id: 2, title: 'Cabana exemplu 2', photo: 'p2', night: 'vineri, 4 dec', full: 'vineri, 4 dec 2026', checkin: 'vineri, 4 dec', checkout: 'sâmbătă, 5 dec', buy: 520, end: T0 + 30 * H + 12 * M,
         bids: [{ n: 'Ofertant 1', a: 350, t: T0 }, { n: 'Ofertant 2', a: 330, t: T0 - 25 * M }, { n: 'Ofertant 3', a: 320, t: T0 - 65 * M }] },
    3: { id: 3, title: 'Cabana exemplu 3', photo: 'p2 p3', night: 'vineri, 4 dec', full: 'vineri, 4 dec 2026', checkin: 'vineri, 4 dec', checkout: 'sâmbătă, 5 dec', buy: 480, end: T0 + 38 * H + 5 * M,
         bids: [{ n: 'Ofertant 2', a: 380, t: T0 }, { n: 'Ofertant 1', a: 360, t: T0 - 20 * M }, { n: 'Ofertant 3', a: 340, t: T0 - 70 * M }] }
  };
  var state = { cabin: 1, view: 'home', won: { cabin: 1, amount: 420 } };
  var STEP = 10;

  function top(c) { return c.bids[0]; }
  function sortBids(c) { c.bids.sort(function (a, b) { return b.a - a.a || b.t - a.t; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtCd(c) {
    var s = Math.max(0, Math.ceil((c.end - Date.now()) / 1000));
    if (s === 0) return 'închisă';
    var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    return (d ? d + ' zi ' : '') + h + 'h ' + pad(m) + 'm ' + pad(x) + 's';
  }
  function fmtAgo(t) {
    var s = (Date.now() - t) / 1000;
    if (s < 60) return 'acum';
    if (s < 3600) return Math.floor(s / 60) + ' min';
    return Math.floor(s / 3600) + 'h';
  }
  function who(b) { return b.me ? 'Tu' : b.n; }

  var B = {
    cd: fmtCd,
    max: function (c) { return top(c).a + ' lei'; },
    who: function (c) { return who(top(c)); },
    buy: function (c) { return c.buy + ' lei'; },
    buyn: function (c) { return c.buy; },
    night: function (c) { return c.night; },
    title: function (c) { return c.title; },
    titleDate: function (c) { return c.title + ' · ' + c.night; }
  };
  function lei(n) {
    var x = Math.round(n * 100) / 100;
    var s = x.toFixed(2).replace('.', ',');
    if (s.slice(-3) === ',00') s = s.slice(0, -3);
    return s + ' lei';
  }
  function wonFee() { return Math.round(state.won.amount * 0.05 * 100) / 100; }
  function wonNet() { return Math.round((state.won.amount - wonFee()) * 100) / 100; }
  var W = {
    title: function (c) { return c.title; },
    date: function (c) { return c.full + ' · 1 noapte'; },
    amt: function () { return lei(state.won.amount); },
    fee: function () { return '− ' + lei(wonFee()); },
    net: function () { return lei(wonNet()); },
    card: function () { return 'Cardul salvat •••• 4242 · ' + lei(state.won.amount); },
    'in': function (c) { return 'Check-in: ' + c.checkin + ', de la 15:00'; },
    out: function (c) { return 'Check-out: ' + c.checkout + ', până la 11:00'; }
  };

  function cur() { return cabins[state.cabin]; }

  function renderBound() {
    $$('[data-k]').forEach(function (el) {
      var c = el.dataset.c ? cabins[el.dataset.c] : cur();
      var t = B[el.dataset.k](c);
      if (el.textContent !== String(t)) el.textContent = t;
    });
    var wc = cabins[state.won.cabin];
    $$('[data-w]').forEach(function (el) { el.textContent = W[el.dataset.w](wc); });
    $$('[data-photo]').forEach(function (el) {
      var c = el.dataset.photo === 'w' ? wc : cur();
      el.className = el.className.replace(/\bp[123]\b/g, '').replace(/\s+/g, ' ').trim() + ' ' + c.photo;
    });
  }
  function tickCd() {
    $$('[data-k="cd"]').forEach(function (el) {
      var c = el.dataset.c ? cabins[el.dataset.c] : cur();
      el.textContent = fmtCd(c);
    });
  }

  function li(b, i, own) {
    var name = own ? (b.me ? 'Ofertant 4' : b.n) : who(b);
    return '<li' + (b.me && !own ? ' class="me"' : '') + '><span>' + name + '</span><b>' + b.a + ' lei · ' + fmtAgo(b.t) + '</b></li>';
  }
  function renderHist(animate) {
    var c = cur();
    $('#hist').innerHTML = c.bids.slice(0, 3).map(function (b, i) { return li(b, i); }).join('');
    if (animate) $('#hist li').classList.add('new');
  }
  function bidRows(c, n) {
    return c.bids.slice(0, n).map(function (b, i) {
      return '<li' + (i === 0 ? ' class="first"' : '') + '><span class="rk">' + (i + 1) + '</span>' + (b.me ? 'Ofertant 4' : b.n) + '<b>' + b.a + ' lei</b></li>';
    }).join('');
  }
  function renderOwner() {
    $('#o-bids').innerHTML = bidRows(cabins[1], 3);
    $('#o-all').innerHTML = bidRows(cabins[1], 8);
  }
  function renderBidScreen() {
    var c = cur(), min = top(c).a + STEP;
    $('#b-min').textContent = '(minim ' + min + ' lei)';
    $('#b-min').classList.remove('errt');
    var ob = $('#outb');
    if (c.outbid) { $('#outb-t').innerHTML = c.outbid; ob.classList.add('show'); } else ob.classList.remove('show');
  }
  function setInput(v) { $('#b-input').value = v; $('#b-inp').classList.remove('err'); }
  function renderAll(animate) {
    renderBound(); renderHist(animate); renderOwner(); renderBidScreen();
  }

  /* ---------- navigare ---------- */
  var TAB = { home: 0, cabin: 1, bid: 1, won: 2, review: 2, account: 3, 'o-panou': 0, 'o-cabana': 1, 'o-oferte': 2, 'o-plati': 3 };
  var hn = 0;
  function show(view) {
    state.view = view;
    var owner = view.indexOf('o-') === 0;
    $$('.screen').forEach(function (s) { s.classList.toggle('active', s.id === 's-' + view); });
    $('#tabs-client').hidden = owner;
    $('#tabs-owner').hidden = !owner;
    $$('.tab', owner ? $('#tabs-owner') : $('#tabs-client')).forEach(function (t, i) { t.classList.toggle('on', i === TAB[view]); });
    $('#status').classList.toggle('light', view === 'cabin');
    var m = $('#s-' + view + ' main'); if (m) m.scrollTop = 0;
    if (view === 'bid') { var c = cur(); setInput(top(c).a + STEP); }
    if (view === 'account') { var sw = $('#sw-owner'); sw.classList.remove('on'); sw.setAttribute('aria-checked', 'false'); }
    if (view === 'review') showReview();
    renderAll(false);
  }
  function go(view, cabinId) {
    if (cabinId) state.cabin = +cabinId;
    if (view === 'cabin' && !cabinId && state.view === 'cabin') { return; }
    if (view === state.view && !cabinId) { var m = $('#s-' + view + ' main'); if (m) m.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    hn++;
    try { history.pushState({ n: hn, v: view, c: state.cabin }, ''); } catch (e) {}
    show(view);
  }
  function back(fallback) {
    if (history.state && history.state.n > 0) history.back();
    else { state.view = ''; show(fallback); try { history.replaceState({ n: 0, v: fallback, c: state.cabin }, ''); } catch (e) {} }
  }
  window.addEventListener('popstate', function (e) {
    var s = e.state || { n: 0, v: 'home', c: 1 };
    hn = s.n || 0; if (s.c) state.cabin = s.c;
    show(s.v || 'home');
  });

  /* ---------- toast ---------- */
  var toastT;
  function toast(msg, kind) {
    var t = $('#toast');
    $('#toast-t').textContent = msg;
    t.className = 'toast show' + (kind ? ' ' + kind : '');
    $('i', t).textContent = kind === 'err' ? '!' : kind === 'warn' ? '😮' : '✓';
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }

  /* ---------- licitare ---------- */
  function sendBid() {
    var c = cur(), min = top(c).a + STEP, inp = $('#b-input');
    var v = parseInt(inp.value.replace(/\D/g, ''), 10);
    if (!v || v < min) {
      var box = $('#b-inp'); box.classList.remove('err'); void box.offsetWidth; box.classList.add('err');
      $('#b-min').classList.add('errt');
      toast('Oferta minimă este ' + min + ' lei', 'err');
      return;
    }
    c.bids.push({ n: 'Ofertant 4', a: v, t: Date.now(), me: true });
    sortBids(c);
    c.outbid = null;
    renderAll(true);
    setInput(v + STEP);
    var mx = $('#b-max'); mx.classList.remove('bump'); void mx.offsetWidth; mx.classList.add('bump');
    toast('Oferta ta a fost trimisă');
    clearTimeout(c.timer);
    c.timer = setTimeout(function () { outbid(c, v); }, 4500);
  }
  function outbid(c, mine) {
    if (top(c).a !== mine) return;
    var a = mine + 20;
    c.bids.push({ n: 'Ofertant 2', a: a, t: Date.now() });
    sortBids(c);
    c.outbid = '<b>Ai fost depășit.</b> Oferta ta de ' + mine + ' lei a fost întrecută. Oferta maximă e acum ' + a + ' lei (Ofertant 2).';
    renderAll(true);
    if (state.view === 'bid') { setInput(a + STEP); }
    if (state.cabin === c.id && state.view !== 'bid') toast('Ai fost depășit la ' + c.title, 'warn');
    if (state.view === 'bid' && state.cabin === c.id) { $('#outb').scrollIntoView({ block: 'nearest' }); if (navigator.vibrate) navigator.vibrate(60); }
  }
  function buyNow() {
    var c = cur(); clearTimeout(c.timer);
    state.won = { cabin: c.id, amount: c.buy };
    go('won');
  }


  /* ---------- review ---------- */
  var STAR_L = ['', 'Slab', 'Așa și așa', 'Ok', 'Foarte bine', 'Superb'];
  var review = { stars: 0, sent: false };
  function setStars(n) {
    review.stars = n;
    $$('.rv-star').forEach(function (s) {
      var v = +s.dataset.star;
      s.classList.toggle('on', v <= n);
      s.setAttribute('aria-checked', v === n ? 'true' : 'false');
    });
    var g = $('#rv-grade');
    g.textContent = STAR_L[n] || 'Alege o notă';
    g.classList.toggle('idle', n < 1);
    $('#rv-send').disabled = n < 1;
  }
  function showReview() {
    $('#rv-form').classList.toggle('hide', !!review.sent);
    $('#rv-thanks').classList.toggle('hide', !review.sent);
  }
  function sendReview() {
    if (review.stars < 1) return;
    review.sent = true;
    showReview();
    var m = $('#s-review main'); if (m) m.scrollTop = 0;
  }
  function onReviewInput() {
    var t = $('#rv-text');
    if (t.value.length > 300) t.value = t.value.slice(0, 300);
    $('#rv-count').textContent = t.value.length;
  }

  /* ---------- fereastră plată ---------- */
  function openSheet() {
    var sh = $('#pay-sheet');
    sh.classList.add('open');
    sh.setAttribute('aria-hidden', 'false');
    renderAll(false);
  }
  function closeSheet() {
    var sh = $('#pay-sheet');
    sh.classList.remove('open');
    sh.setAttribute('aria-hidden', 'true');
  }

  /* ---------- evenimente ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var el;
    if ((el = t.closest('[data-fav]'))) { e.stopPropagation(); el.classList.toggle('on'); return; }
    if ((el = t.closest('[data-back]'))) { back(el.dataset.back); return; }
    if ((el = t.closest('[data-buy]'))) { buyNow(); return; }
    if ((el = t.closest('[data-add]'))) {
      var inp = $('#b-input'), v = parseInt(inp.value.replace(/\D/g, ''), 10) || (top(cur()).a);
      setInput(v + (+el.dataset.add)); return;
    }
    if ((el = t.closest('[data-seg]'))) {
      $$('.seg button').forEach(function (b) { b.classList.toggle('on', b === el); });
      var map = el.dataset.seg === 'map';
      $('#v-list').classList.toggle('hide', map); $('#v-map').classList.toggle('hide', !map);
      return;
    }
    if ((el = t.closest('[data-toast]'))) { toast(el.dataset.toast); return; }
    if ((el = t.closest('#sw-owner'))) {
      el.classList.add('on'); el.setAttribute('aria-checked', 'true');
      setTimeout(function () { go('o-panou'); }, 380); return;
    }
    if (t.closest('#b-send')) { sendBid(); return; }
    if ((el = t.closest('[data-open-sheet]'))) { openSheet(el.dataset.openSheet); return; }
    if ((el = t.closest('[data-close-sheet]'))) { closeSheet(); return; }
    if ((el = t.closest('[data-star]'))) { setStars(+el.dataset.star); return; }
    if (t.closest('#rv-send')) { sendReview(); return; }
    if ((el = t.closest('[data-go]'))) { go(el.dataset.go, el.dataset.cabin); return; }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && $('#pay-sheet').classList.contains('open')) { e.preventDefault(); closeSheet(); }
    else if (e.key === 'Enter' && e.target.id === 'b-input') { e.preventDefault(); sendBid(); }
    else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button]')) { e.preventDefault(); e.target.click(); }
  });
  $('#b-input').addEventListener('input', function () { this.value = this.value.replace(/\D/g, ''); $('#b-inp').classList.remove('err'); $('#b-min').classList.remove('errt'); });
  $('#rv-text').addEventListener('input', onReviewInput);
  $('#rv-grade').classList.add('idle');
  setStars(0);

  /* ---------- pornire ---------- */
  try { history.replaceState({ n: 0, v: 'home', c: 1 }, ''); } catch (e) {}
  show('home');
  setInterval(tickCd, 1000);
  setInterval(function () { renderHist(false); }, 15000);

  /* ---------- splash ---------- */
  var sp = $('#splash'), ended = false;
  function end(fast) {
    if (ended) return; ended = true;
    if (fast) sp.classList.add('fast');
    sp.classList.add('leave');
    setTimeout(function () { sp.classList.add('gone'); }, fast ? 180 : 330);
  }
  sp.addEventListener('pointerdown', function () { end(true); });
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) {
    sp.classList.add('static');
    setTimeout(function () { end(); }, 1100);
  } else {
    var started = false;
    var start = function () { if (started) return; started = true; sp.classList.add('play'); setTimeout(function () { end(); }, 2000); };
    if (document.fonts && document.fonts.load) document.fonts.load('800 58px Nunito').then(start, start); else start();
    setTimeout(start, 200);
  }
})();
