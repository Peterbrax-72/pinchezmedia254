/* Pinchez Media 254 - Portal PDF builder.
   Turns a generated document (the .doc element shown on screen) into a real, text-based A4 PDF:
   brand header on page 1, running header after that, contact footer and "Page x of y" on every page.
   Needs jsPDF + AutoTable from /portal/vendor/ (loaded on demand by docs.js). */
(function () {
'use strict';
const COB = [35, 56, 214], ORG = [255, 122, 26], INK = [11, 16, 51], GREY = [90, 96, 120], LINE = [213, 217, 232], LIGHT = [238, 241, 255], PEACH = [255, 232, 214];
const PW = 210, PH = 297, ML = 16, MR = 16, MT = 22, MB = 25, CW = PW - ML - MR, PT = 0.3528;
const clean = s => String(s == null ? '' : s).replace(/\u2212/g, '-').replace(/\u2610/g, '[   ]').replace(/\u2192/g, '->').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\u2026/g, '...').replace(/\u00a0/g, ' ').replace(/[^\x09\x0a\x20-\x7e\xa0-\xff\u2013\u2014\u2022]/g, '?');
const fontOf = w => (w.b && w.i ? 'bolditalic' : w.b ? 'bold' : w.i ? 'italic' : 'normal');
function runs(node, st, out) { st = st || {}; out = out || []; node.childNodes.forEach(n => { if (n.nodeType === 3) { const t = clean(n.nodeValue).replace(/\s+/g, ' '); if (t) out.push({ t, b: !!st.b, i: !!st.i }); } else if (n.nodeType === 1) { const g = n.tagName; if (g === 'BR') out.push({ br: true }); else runs(n, { b: st.b || g === 'B' || g === 'STRONG', i: st.i || g === 'I' || g === 'EM' }, out); } }); return out; }
function running(pdf, S, page) { if (S.hdr.has(page)) return; S.hdr.add(page); pdf.setFont('helvetica', 'bold').setFontSize(9).setTextColor(...COB).text('Pinchez Media 254', ML, 11); pdf.setFont('helvetica', 'normal').setTextColor(...GREY).text(clean(S.title + '  ' + S.no), PW - MR, 11, { align: 'right' }); pdf.setDrawColor(...COB).setLineWidth(0.5).line(ML, 13.5, PW - MR, 13.5); }
function newPage(pdf, S) { pdf.addPage(); running(pdf, S, pdf.getNumberOfPages()); S.y = MT; }
function need(pdf, S, h) { if (S.y + h > PH - MB) newPage(pdf, S); }
function write(pdf, S, rs, x, w, size, color, lh) {
  pdf.setFontSize(size); const lines = [[]]; let lw = 0;
  rs.forEach(r => { if (r.br) { lines.push([]); lw = 0; return; } r.t.split(/(\s+)/).forEach(tok => { if (!tok) return; const wd = { t: tok, b: r.b, i: r.i, sp: /^\s+$/.test(tok) }; pdf.setFont('helvetica', fontOf(wd)); wd.w = pdf.getTextWidth(tok); const L = lines[lines.length - 1];
    if (wd.sp) { if (L.length) { L.push(wd); lw += wd.w; } return; } if (lw + wd.w > w && L.length) { while (L.length && L[L.length - 1].sp) L.pop(); lines.push([]); lw = 0; } lines[lines.length - 1].push(wd); lw += wd.w; }); });
  lines.forEach(L => { need(pdf, S, lh); let cx = x; L.forEach(wd => { pdf.setFont('helvetica', fontOf(wd)).setFontSize(size).setTextColor(...color); pdf.text(wd.t, cx, S.y + size * PT * 0.86); cx += wd.w; }); S.y += lh; });
}
function table(pdf, S, el) {
  const kv = el.classList.contains('dkv'); let head;
  if (!kv) head = [[...el.querySelectorAll('thead th')].map(th => ({ content: clean(th.textContent), styles: { halign: th.classList.contains('r') ? 'right' : 'left' } }))];
  const body = [...el.querySelectorAll('tbody tr')].map(tr => { const strong = tr.classList.contains('strong'); return [...tr.children].map(td => { const txt = clean(td.textContent.replace(/\s+/g, ' ').trim()), b = td.querySelector('b'); const bold = td.tagName === 'TH' || strong || (b && b.textContent.trim() === td.textContent.trim() && txt !== '');
    return { content: txt, styles: { halign: td.classList.contains('r') ? 'right' : 'left', fontStyle: bold ? 'bold' : 'normal', ...(td.tagName === 'TH' ? { fillColor: LIGHT } : {}), ...(strong ? { fillColor: PEACH } : {}) } }; }); });
  need(pdf, S, 22);
  pdf.autoTable({ head, body, startY: S.y, margin: { left: ML, right: MR, top: MT, bottom: MB }, theme: 'grid', columnStyles: kv ? { 0: { cellWidth: 62 } } : {},
    styles: { font: 'helvetica', fontSize: 9, cellPadding: { top: 2.2, bottom: 2.2, left: 2.6, right: 2.6 }, textColor: INK, lineColor: LINE, lineWidth: 0.2, overflow: 'linebreak', valign: 'middle' }, headStyles: { fillColor: COB, textColor: 255, fontStyle: 'bold', lineColor: COB },
    didParseCell: d => { if (d.section === 'body' && /^signature/i.test(String((d.row.raw[0] || {}).content || ''))) d.cell.styles.minCellHeight = 14; }, didDrawPage: d => { if (d.pageNumber > 1) running(pdf, S, d.pageNumber); } });
  S.y = pdf.lastAutoTable.finalY + 4;
}
function firstHeader(pdf, S, doc, logo) {
  const dt = doc.querySelector('.dt'), title = dt.querySelector('b').textContent, owner = (dt.querySelector('span') || {}).textContent || '', name = doc.querySelector('.dn b').textContent, tag = (doc.querySelector('.dn span') || {}).textContent || '';
  if (logo) pdf.addImage(logo, 'PNG', ML, 11, 15, 15);
  pdf.setFont('helvetica', 'bold').setFontSize(17).setTextColor(...COB).text(clean(name), ML + 18.5, 18.2); pdf.setFont('helvetica', 'normal').setFontSize(8.5).setTextColor(...GREY).text(clean(tag), ML + 18.5, 23.2);
  pdf.setFont('helvetica', 'bold').setFontSize(13).setTextColor(...ORG).text(clean(title), PW - MR, 17.5, { align: 'right' }); pdf.setFont('helvetica', 'normal').setFontSize(8.5).setTextColor(...GREY).text(clean(owner), PW - MR, 22.5, { align: 'right' });
  pdf.setDrawColor(...COB).setLineWidth(0.9).line(ML, 28.5, PW - MR, 28.5); S.y = 32.5;
  const meta = doc.querySelector('.dmeta'); if (meta) { const rs = []; meta.querySelectorAll('span').forEach(sp => { runs(sp, {}, rs); rs.push({ t: '      ' }); }); write(pdf, S, rs, ML, CW, 9, GREY, 4.6); S.y += 1.5; }
  S.title = clean(title); S.no = ((meta && meta.querySelector('b')) || {}).textContent || '';
}
function footers(pdf, doc) {
  const lines = [...doc.querySelectorAll('.df div')].map(d => clean(d.textContent)), n = pdf.getNumberOfPages();
  for (let p = 1; p <= n; p++) { pdf.setPage(p); pdf.setDrawColor(...ORG).setLineWidth(0.5).line(ML, PH - 19, PW - MR, PH - 19); pdf.setFont('helvetica', 'bold').setFontSize(7.5).setTextColor(...COB).text(lines[0] || '', PW / 2, PH - 15, { align: 'center' });
    pdf.setFont('helvetica', 'normal').setTextColor(...GREY).text(lines[1] || '', PW / 2, PH - 11.5, { align: 'center' }); pdf.text('Page ' + p + ' of ' + n, PW - MR, PH - 7, { align: 'right' }); }
}
function loadLogo() { return new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = '/logo.png'; }); }
async function build(doc) {
  const { jsPDF } = window.jspdf, pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true }), S = { y: 0, hdr: new Set([1]), title: '', no: '' }, logo = await loadLogo();
  firstHeader(pdf, S, doc, logo);
  [...doc.children].forEach(el => { const t = el.tagName, c = el.classList;
    if (c.contains('dh') || c.contains('dmeta') || c.contains('df')) return;
    if (t === 'H2') { need(pdf, S, 24); S.y += 3; pdf.setFillColor(...ORG).rect(ML, S.y, 1.3, 5.4, 'F'); write(pdf, S, [{ t: clean(el.textContent), b: true }], ML + 3.8, CW - 4, 12.5, COB, 6.6); S.y += 1.4; }
    else if (t === 'H3') { need(pdf, S, 18); S.y += 1.2; write(pdf, S, [{ t: clean(el.textContent), b: true }], ML, CW, 10.5, INK, 5); }
    else if (t === 'P') { write(pdf, S, runs(el), ML, CW, 10, INK, 4.8); S.y += 1.8; }
    else if (t === 'UL' || t === 'OL') { el.querySelectorAll(':scope > li').forEach((li, k) => { need(pdf, S, 6); pdf.setFont('helvetica', 'bold').setFontSize(10).setTextColor(...ORG).text(t === 'OL' ? (k + 1) + '.' : '\u2022', ML + 2, S.y + 3.6); write(pdf, S, runs(li), ML + 7, CW - 7, 10, INK, 4.8); S.y += 0.8; }); S.y += 1.5; }
    else if (t === 'TABLE') table(pdf, S, el); });
  footers(pdf, doc); pdf.setProperties({ title: S.title + ' ' + S.no, author: 'Pinchez Media 254', creator: 'Pinchez Media 254 client portal' }); return pdf;
}
window.PMPdf = { build, async save(node, filename) { const pdf = await build(node); pdf.save(filename); return pdf; } };
})();
