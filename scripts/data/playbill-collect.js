// Run in a browser tab on https://playbill.com/grosses (one request at a time, about 3-4 seconds apart).
// Step 1 collects weekly rows from 8 Mar 2020; step 2 summarises them into data-src/playbill.txt lines.
// Source: Playbill weekly Broadway grosses (figures from the Broadway League).

// ---- step 1: collect ----
async function collect() {
  const weeks = [...document.querySelectorAll('select option')].map((o) => o.textContent.trim()).filter((w) => w >= '2020-03-08').reverse();
  window.__pb = { rows: {}, prods: [], idx: {} };
  for (const w of weeks) {
    const html = await fetch('/grosses?week=' + w).then((r) => r.text());
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const out = [];
    doc.querySelectorAll('table tbody tr').forEach((tr) => {
      const a = tr.querySelector('td.col-0 a');
      if (!a) return;
      const id = (a.href.match(/production=([\w-]+)/) || [])[1] || '';
      const name = a.querySelector('.data-value').textContent.trim();
      const theatre = (tr.querySelector('td.col-0 .subtext')?.textContent || '').trim();
      if (!(id in __pb.idx)) { __pb.idx[id] = __pb.prods.length; __pb.prods.push(name + '~' + theatre); }
      const v = (c) => tr.querySelector('td.col-' + c)?.getAttribute('data-sort-value') || '';
      const sub = (c) => (tr.querySelector('td.col-' + c + ' .subtext')?.textContent || '').replace(/[$,%]/g, '').trim();
      // id, gross, potential, avg ticket, top ticket, seats sold, seats in theatre, perfs, previews, capacity
      out.push([__pb.idx[id], v(1), sub(1), v(3), sub(3), v(4), sub(4), v(5), sub(5), v(6)]);
    });
    __pb.rows[w] = out;
  }
}

// ---- step 2: summarise ----
function summarise() {
  const weeks = Object.keys(__pb.rows).sort();
  const by = {}; const lines = [];
  for (const w of weeks) {
    let gross = 0, seats = 0;
    for (const r of __pb.rows[w]) {
      const [i, gr, , av, , se, , pf, pv, cap] = r;
      gross += +gr || 0; seats += +se || 0;
      (by[i] = by[i] || []).push({ w, gr: +gr || 0, av: +av || 0, cap: +cap || 0, play: (+pf || 0) + (+pv || 0) > 0 });
    }
    lines.push(['W', w.replace(/-/g, ''), (gross / 1000).toFixed(1), seats].join('|'));
  }
  for (const [i, rs] of Object.entries(by)) {
    const [name, theatre] = __pb.prods[i].split('~');
    lines.push(['P', i, name, theatre].join('|'));
    const p = rs.filter((r) => r.play);
    if (p.length) {
      const c8 = p.slice(0, 8).reduce((a, r) => a + r.cap, 0) / Math.min(8, p.length);
      lines.push(['R', i, p[0].w, p.at(-1).w, p.length, Math.round(c8 * 1000)].join('|'));
    }
    const m = {};
    for (const r of rs) { const k = r.w.slice(2, 4) + r.w.slice(5, 7); (m[k] = m[k] || []).push(r); }
    lines.push(['G', i, Object.entries(m).map(([k, a]) => k + ':' + [Math.round(a.reduce((s, r) => s + r.gr, 0) / 1000), (a.reduce((s, r) => s + r.cap, 0) / a.length * 100).toFixed(1), Math.round(a.reduce((s, r) => s + r.av, 0) / a.length), a.length].join(',')).join(';')].join('|'));
  }
  return lines.join('\n');
}
