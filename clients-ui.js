/* Draws the scrolling "Brands I've worked with" showcase and its pop-up from clients-data.js. Nothing to edit here. */
(function () {
  'use strict';
  var data = window.PM_CLIENTS || [];
  var SERVICES = [
    ['Web design and development', 'Fast, mobile-friendly websites that look right on every phone, frontend only or full stack.'],
    ['Hosting and setup', 'Hosting, secure HTTPS and launch, so your site is online and stays online.'],
    ['SEO', 'Page titles, structured data and sitemaps so customers can find you on Google.'],
    ['Google Business Profile', 'Set up and tidy your listing so you show on Google Maps and Search.'],
    ['Branding and graphics', 'Logos, business cards, brochures and social media designs.'],
    ['Support after launch', 'Updates, fixes and ICT support when something needs attention.']];
  var PALETTES = [['#2338D6', '#0B1033'], ['#0F766E', '#0B2B35'], ['#C2410C', '#4A1D0C'], ['#4F46E5', '#1E1B4B'], ['#0E7490', '#0B1033']];
  var ui = { moved: false }, dlg = null, lastFocus = null;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function initials(name) { var w = name.replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(function (x) { return x && !/^(and|of|the|ltd|limited)$/i.test(x); }); return ((w[0] || '').charAt(0) + (w[1] || '').charAt(0)).toUpperCase(); }
  function logoChip(c, big) {
    var w = el('span', 'clogo' + (big ? ' big' : '')), m = el('span', 'cm', initials(c.name)); m.setAttribute('aria-hidden', 'true'); w.appendChild(m); w.appendChild(el('b', null, c.name));
    if (c.logo) { var i = new Image(); i.alt = c.name + ' logo'; i.onload = function () { w.replaceChildren(i); }; i.src = c.logo; } return w;
  }
  function preview(c, idx) {
    var p = el('span', 'cprev'), pal = PALETTES[idx % PALETTES.length], bar = el('span', 'cbar'); p.style.setProperty('--a', pal[0]); p.style.setProperty('--b', pal[1]);
    for (var k = 0; k < 3; k++) bar.appendChild(document.createElement('i')); p.appendChild(bar);
    if (c.shot) { var s = new Image(); s.className = 'cshot'; s.alt = 'Website preview for ' + c.name; s.onload = function () { p.replaceChildren(bar, s); }; s.src = c.shot; }
    var b = el('span', 'cbody'), nav = el('span', 'cnav'); for (var j = 0; j < 4; j++) nav.appendChild(document.createElement('i'));
    b.appendChild(nav); b.appendChild(el('span', 'chero', c.name)); b.appendChild(el('span', 'cline')); b.appendChild(el('span', 'cline s'));
    var t = el('span', 'ctiles'); for (var q = 0; q < 3; q++) t.appendChild(document.createElement('i')); b.appendChild(t); p.appendChild(b); return p;
  }
  /* ---- pop-up ---- */
  function openDialog(c) {
    if (!dlg) { dlg = document.createElement('dialog'); dlg.className = 'cdlg'; dlg.setAttribute('aria-labelledby', 'cdlg-title');
      dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener('close', function () { document.documentElement.classList.remove('cmodal'); if (lastFocus && lastFocus.focus) lastFocus.focus(); });
      document.body.appendChild(dlg); }
    var inn = el('div', 'in'), x = el('button', 'cx', '\u2715'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', function () { dlg.close(); });
    var hd = el('div', 'chd'), tx = el('div'), h = el('h2', null, c.name); h.id = 'cdlg-title'; tx.appendChild(h);
    var meta = [c.sector, c.place].filter(Boolean).join(' \u00b7 '); if (meta) tx.appendChild(el('p', 'cmeta', meta)); hd.appendChild(logoChip(c, true)); hd.appendChild(tx); inn.appendChild(hd);
    if (c.work) inn.appendChild(el('p', null, 'What I did for them: ' + c.work + '.'));
    if (c.story) { inn.appendChild(el('h3', null, 'The story')); String(c.story).split(/\n+/).forEach(function (t) { if (t.trim()) inn.appendChild(el('p', null, t.trim())); }); }
    var own = c.services && c.services.length; inn.appendChild(el('h3', null, own ? 'Services provided' : 'Services I offer to brands like this'));
    var grid = el('div', 'csv'); (own ? c.services.map(function (s) { return [s, '']; }) : SERVICES).forEach(function (s) { var d = el('div'); d.appendChild(el('b', null, s[0])); if (s[1]) d.appendChild(el('p', null, s[1])); grid.appendChild(d); }); inn.appendChild(grid);
    var acts = el('div', 'cacts'), a1 = el('a', 'cbt p', 'Start a project'); a1.href = '/contact?need=A%20website&service=Frontend%20Website'; acts.appendChild(a1);
    var a2 = el('a', 'cbt', 'See pricing'); a2.href = '/pricing'; acts.appendChild(a2);
    if (c.url) { var a3 = el('a', 'cbt', 'Visit ' + c.name); a3.href = c.url; a3.target = '_blank'; a3.rel = 'noopener'; acts.appendChild(a3); } inn.appendChild(acts);
    dlg.replaceChildren(x, inn); lastFocus = document.activeElement; document.documentElement.classList.add('cmodal'); dlg.showModal();
  }
  function card(c, idx, clone) {
    var b = el('button', 'ccard'); b.type = 'button'; b.setAttribute('aria-label', c.name + ': see the services I offer'); b.appendChild(preview(c, idx)); b.appendChild(logoChip(c, false));
    if (clone) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
    b.addEventListener('click', function () { if (ui.moved) { ui.moved = false; return; } openDialog(c); }); return b;
  }
  function arrow(dir) { var b = el('button', 'carr ' + (dir < 0 ? 'p' : 'n')); b.type = 'button'; b.setAttribute('aria-label', dir < 0 ? 'Previous brands' : 'Next brands');
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (dir < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '"/></svg>'; return b; }
  /* ---- the scrolling band ---- */
  function showcase(host) {
    if (!data.length) { host.hidden = true; return; }
    host.classList.add('cshow'); var head = el('div', 'chead'); head.appendChild(el('h2', null, 'Brands I\u2019ve worked with')); head.appendChild(el('p', null, 'Tap a brand to see what I can do for your business too.'));
    var wrap = el('div', 'cwrap'), view = el('div', 'cview'), track = el('div', 'ctrack'), prev = arrow(-1), next = arrow(1); view.appendChild(track); wrap.appendChild(view); wrap.appendChild(prev); wrap.appendChild(next); host.appendChild(head); host.appendChild(wrap);
    data.forEach(function (c, i) { track.appendChild(card(c, i, false)); });
    var pos = 0, setW = 0, step = 0, drag = false, sx = 0, sp = 0, paused = false, glide = null, visible = true, last = 0;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, speed = reduce ? 0 : 34;
    function apply() { if (setW) pos = ((pos % setW) + setW) % setW; track.style.transform = 'translate3d(' + (-pos) + 'px,0,0)'; }
    function measure() {
      while (track.children.length > data.length) track.removeChild(track.lastChild);
      var gap = parseFloat(getComputedStyle(track).columnGap) || 28, w = track.children[0].offsetWidth; step = w + gap; setW = data.length * step;
      var sets = 1 + Math.ceil(view.clientWidth / setW); for (var s = 1; s < sets + 1; s++) data.forEach(function (c, i) { track.appendChild(card(c, i, true)); }); apply();
    }
    function glideBy(d) { var from = pos, t0 = performance.now(); glide = function (t) { var k = Math.min(1, (t - t0) / 480), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; pos = from + d * e; apply(); if (k >= 1) glide = null; }; }
    prev.addEventListener('click', function () { glideBy(-step); }); next.addEventListener('click', function () { glideBy(step); });
    function frame(t) { var dt = Math.min(64, t - (last || t)); last = t; if (glide) glide(t); else if (!paused && !drag && visible && speed && !document.hidden && !(dlg && dlg.open)) { pos += speed * dt / 1000; apply(); } requestAnimationFrame(frame); }
    view.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button !== 0) return; drag = true; glide = null; sx = e.clientX; sp = pos; ui.moved = false; });
    window.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - sx; if (Math.abs(dx) > 6) ui.moved = true; pos = sp - dx; apply(); });
    function up() { if (!drag) return; drag = false; setTimeout(function () { ui.moved = false; }, 0); } window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    host.addEventListener('focusin', function (e) { paused = !!(e.target.matches && e.target.matches(':focus-visible')); }); host.addEventListener('focusout', function () { paused = false; });
    view.addEventListener('scroll', function () { if (view.scrollLeft) { pos += view.scrollLeft; view.scrollLeft = 0; apply(); } });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(host);
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(measure, 150); });
    measure(); requestAnimationFrame(frame); host._pm = { get pos() { return pos; }, glideBy: glideBy, setW: function () { return setW; } };
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-clients="showcase"]'), showcase);
})();
