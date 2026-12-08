/* Draws the "Brands I've worked with" blocks from clients-data.js. Nothing to edit here. */
(function () {
  'use strict';
  var data = window.PM_CLIENTS || [];
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function initials(name) { var w = name.replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(function (x) { return x && !/^(and|of|the|ltd|limited)$/i.test(x); }); return ((w[0] || '').charAt(0) + (w[1] || '').charAt(0)).toUpperCase(); }
  function mark(c) { var m = el('span', 'cm'); m.setAttribute('aria-hidden', 'true'); m.textContent = initials(c.name);
    if (c.logo) { var i = document.createElement('img'); i.alt = ''; i.onload = function () { m.textContent = ''; m.appendChild(i); }; i.src = c.logo; } return m; }
  function strip(host) { data.forEach(function (c) { var t = el('div', 'ct'); t.appendChild(mark(c)); var d = el('div'); d.appendChild(el('b', null, c.name)); if (c.sector) d.appendChild(el('span', 'cs', c.sector)); t.appendChild(d); host.appendChild(t); }); }
  function grid(host) { data.forEach(function (c) { var a = el('article', 'cc'), top = el('div', 'ctop'), h = el('div'); top.appendChild(mark(c)); h.appendChild(el('span', 'k', c.sector || 'Client')); h.appendChild(el('h3', null, c.name)); top.appendChild(h); a.appendChild(top);
    var line = [c.work, c.place].filter(Boolean).join(' \u00b7 '); if (line) a.appendChild(el('p', null, line));
    if (c.url) { var l = el('a', null, 'Visit website'); l.href = c.url; l.target = '_blank'; l.rel = 'noopener'; a.appendChild(l); } host.appendChild(a); }); }
  Array.prototype.forEach.call(document.querySelectorAll('[data-clients]'), function (h) { (h.getAttribute('data-clients') === 'grid' ? grid : strip)(h); });
})();
