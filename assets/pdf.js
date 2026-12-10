// Port Virtual Game pilot 261214PVG – builds a clean PDF of one workbook challenge.
// Uses jsPDF + jsPDF-AutoTable (assets/vendor). Exposes window.pvgPdf(pane, meta).
(function () {
  const NAVY = [11, 45, 99], BLUE = [22, 65, 148], CYAN = [0, 159, 227], AMBER = [249, 178, 51], INK = [30, 41, 59], GREY = [100, 116, 139], LINE = [214, 222, 235], SOFT = [241, 245, 251];
  const WIN = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';
  const MAP = { '→': '->', '←': '<-', '≥': '>=', '≤': '<=', '✓': 'OK', '✔': 'OK', '✗': 'X', '×': 'x', ' ': ' ', ' ': ' ', ' ': ' ', '🔒': '' };
  function clean(s) {
    s = String(s == null ? '' : s).replace(/\r/g, '');
    let o = '';
    for (const ch of s) {
      if (MAP[ch] !== undefined) { o += MAP[ch]; continue; }
      const c = ch.codePointAt(0);
      o += (c < 256 || WIN.includes(ch)) ? ch : '?';
    }
    return o.replace(/[ \t]+\n/g, '\n').trim();
  }
  const txt = el => clean((el && el.textContent || '').replace(/\s+/g, ' '));
  function val(el) {
    if (el.type === 'checkbox') return el.checked ? 'Yes' : 'No';
    if (el.tagName === 'SELECT') return el.value || '';
    return el.value || '';
  }
  function cellValue(td) {
    const f = td.querySelectorAll('input,select,textarea');
    if (f.length) return clean([...f].map(val).filter(Boolean).join(' · '));
    return txt(td);
  }
  async function loadImg(src) {
    try {
      const r = await fetch(src); if (!r.ok) return null;
      const b = await r.blob();
      const url = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(b); });
      const dim = await new Promise(res => { const i = new Image(); i.onload = () => res([i.naturalWidth, i.naturalHeight]); i.onerror = () => res(null); i.src = url; });
      return dim ? { url, w: dim[0], h: dim[1] } : null;
    } catch (e) { return null; }
  }

  // Turns the pane into a list of blocks in reading order.
  function blocks(pane) {
    const out = [];
    const SEL = 'h3,table.t,.field,.kpis,.checks,.statement,p.hint';
    [...pane.querySelectorAll('.sec')].forEach((sec, si) => {
      const nodes = [...sec.querySelectorAll(SEL)].filter(n => !n.parentElement.closest('table.t,.kpis,.checks,.statement'));
      nodes.forEach(n => {
        if (n.matches('h3')) out.push({ t: 'h', text: txt(n) });
        else if (n.matches('.field')) {
          const f = n.querySelector('input,select,textarea'); if (!f) return;
          out.push({ t: 'kv', k: txt(n.querySelector('label')), v: clean(val(f)) });
        } else if (n.matches('.kpis')) n.querySelectorAll('.kpi').forEach(kp => out.push({ t: 'kv', k: txt(kp.querySelector('span')), v: txt(kp.querySelector('b')) }));
        else if (n.matches('.checks')) n.querySelectorAll('label').forEach(l => out.push({ t: 'kv', k: txt(l), v: l.querySelector('input').checked ? 'Yes' : 'No' }));
        else if (n.matches('.statement')) out.push({ t: 'stmt', text: txt(n) });
        else if (n.matches('p.hint')) {
          // only dynamic hints (results), not instructions
          if (si === 0) return;
          if (n.id || n.querySelector('b[id]')) { const s = txt(n); if (s) out.push({ t: 'note', text: s }); }
        } else if (n.matches('table.t')) {
          const hasData = n.querySelector('input,select,textarea,[id],[data-o]');
          if (!hasData) return;
          const ths = [...n.querySelectorAll('thead th')];
          const keep = ths.map((th, i) => txt(th) !== '' ? i : -1).filter(i => i >= 0);
          const head = keep.map(i => txt(ths[i]));
          const body = [...n.querySelectorAll('tbody tr')]
            .map(tr => ({ dyn: !!tr.dataset.row, cells: keep.map(i => tr.children[i] ? cellValue(tr.children[i]) : '') }))
            .filter(r => !r.dyn || r.cells.some(c => c && c !== '–'))
            .map(r => r.cells.map(c => c || '—'));
          out.push({ t: 'table', head, body });
        }
      });
    });
    // drop headings left without content (e.g. reference tables that are not exported)
    return out.filter((b, i) => b.t !== 'h' || (out[i + 1] && out[i + 1].t !== 'h'));
  }

  window.pvgPdf = async function (pane, meta) {
    const J = window.jspdf && window.jspdf.jsPDF;
    if (!J) throw new Error('PDF library not loaded');
    const doc = new J({ unit: 'mm', format: 'a4' });
    if (typeof doc.autoTable !== 'function') throw new Error('PDF table plugin not loaded');
    const W = 210, H = 297, M = 14, CW = W - 2 * M;
    const [pvg, ee] = await Promise.all([loadImg('assets/pvg-logo.jpg'), loadImg('assets/ee-logo.jpg')]);

    // ---- header ----
    let y = 10;
    if (pvg) { const h = 13, w = h * pvg.w / pvg.h; doc.addImage(pvg.url, 'JPEG', M, y, w, h); }
    if (ee) { const h = 10, w = Math.min(h * ee.w / ee.h, 50); doc.addImage(ee.url, 'JPEG', W - M - w, y + 1.5, w, w * ee.h / ee.w); }
    y = 27;
    doc.setFillColor(...NAVY); doc.roundedRect(M, y, CW, 22, 2.5, 2.5, 'F');
    doc.setFillColor(...AMBER); doc.rect(M, y + 22 - 1.6, CW, 1.6, 'F');
    doc.setTextColor(...CYAN); doc.setFont('helvetica', 'bold'); doc.setFontSize(8);
    doc.text(clean('PORT VIRTUAL GAME · NOVAWASH IBERIA · PILOT 261214PVG'), M + 6, y + 7);
    doc.setTextColor(255, 255, 255); doc.setFontSize(15);
    doc.text(clean(`Challenge ${meta.challenge} · ${meta.title}`), M + 6, y + 15);
    y += 27;
    doc.autoTable({
      startY: y, margin: { left: M, right: M }, theme: 'plain',
      styles: { fontSize: 8.5, cellPadding: { top: 1.6, bottom: 1.6, left: 2.5, right: 2.5 }, textColor: INK, font: 'helvetica' },
      columnStyles: { 0: { fontStyle: 'bold', textColor: GREY, cellWidth: 26 }, 2: { fontStyle: 'bold', textColor: GREY, cellWidth: 26 } },
      body: [
        ['Team', clean(meta.team || '—'), 'Submitted by', clean(meta.by || '—')],
        ['Members', clean(meta.members || '—'), 'Generated', clean(meta.when)],
        ['Online submission', clean(meta.sent), 'File', clean(meta.file)]
      ],
      didParseCell: d => { if (d.section === 'body') d.cell.styles.fillColor = d.row.index % 2 ? [255, 255, 255] : SOFT; }
    });
    y = doc.lastAutoTable.finalY + 6;

    // ---- body ----
    const need = h => { if (y + h > H - 18) { doc.addPage(); y = 16; } };
    let kv = [];
    const flushKV = () => {
      if (!kv.length) return;
      doc.autoTable({
        startY: y, margin: { left: M, right: M, top: 16, bottom: 18 }, theme: 'grid',
        styles: { fontSize: 8.5, cellPadding: 2, lineColor: LINE, lineWidth: 0.2, textColor: INK, valign: 'top', overflow: 'linebreak' },
        columnStyles: { 0: { cellWidth: 58, fontStyle: 'bold', textColor: NAVY, fillColor: SOFT } },
        body: kv.map(r => [r.k, r.v || '—']),
        didParseCell: d => { if (d.column.index === 1 && d.cell.raw === '—') d.cell.styles.textColor = [160, 170, 185]; }
      });
      y = doc.lastAutoTable.finalY + 4; kv = [];
    };
    blocks(pane).forEach(b => {
      if (b.t === 'kv') { kv.push(b); return; }
      flushKV();
      if (b.t === 'h') {
        need(16);
        y += 2;
        doc.setFillColor(...CYAN); doc.rect(M, y - 3.6, 1.4, 5, 'F');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...NAVY);
        doc.text(b.text, M + 4, y); y += 4;
      } else if (b.t === 'note') {
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...GREY);
        const lines = doc.splitTextToSize(b.text, CW); need(lines.length * 4 + 2);
        doc.text(lines, M, y + 3); y += lines.length * 4 + 3;
      } else if (b.t === 'stmt') {
        doc.setFont('helvetica', 'bold'); doc.setFontSize(10);
        const lines = doc.splitTextToSize(b.text, CW - 12), h = lines.length * 5 + 8; need(h + 2);
        doc.setFillColor(...NAVY); doc.roundedRect(M, y, CW, h, 2, 2, 'F');
        doc.setTextColor(255, 255, 255); doc.text(lines, M + 6, y + 6.5); y += h + 4;
      } else if (b.t === 'table') {
        if (!b.body.length) { doc.setFont('helvetica', 'italic'); doc.setFontSize(8.5); doc.setTextColor(...GREY); need(6); doc.text('No rows completed.', M, y + 3); y += 7; return; }
        const many = b.head.length > 6;
        doc.autoTable({
          startY: y, margin: { left: M, right: M, top: 16, bottom: 18 }, theme: 'grid', head: [b.head], body: b.body,
          styles: { fontSize: many ? 7 : 8.3, cellPadding: many ? 1.4 : 1.9, lineColor: LINE, lineWidth: 0.2, textColor: INK, valign: 'top', overflow: 'linebreak' },
          headStyles: { fillColor: BLUE, textColor: 255, fontStyle: 'bold' },
          columnStyles: { 0: { fontStyle: 'bold', textColor: NAVY } },
          alternateRowStyles: { fillColor: [249, 251, 254] }
        });
        y = doc.lastAutoTable.finalY + 4;
      }
    });
    flushKV();

    // ---- footer ----
    const n = doc.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      doc.setPage(i);
      doc.setDrawColor(...LINE); doc.setLineWidth(0.3); doc.line(M, H - 12, W - M, H - 12);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...GREY);
      doc.text(clean(`Port Virtual Game · NovaWash Iberia · 261214PVG · ${meta.team || ''} · Challenge ${meta.challenge}`), M, H - 7.5);
      doc.text(`Page ${i} of ${n}`, W - M, H - 7.5, { align: 'right' });
    }
    doc.save(meta.file);
    return meta.file;
  };
})();
