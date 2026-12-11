'use client';
import { useMemo, useState } from 'react';
import { useData } from '@/lib/useData';

const pct = (w, m) => (w + m ? (100 * w) / (w + m) : null);
const LEVELS = [
  { k: 's', label: 'Staff', color: 'var(--series-a)' },
  { k: 'm', label: 'Managers', color: '#9a86e8', ring: true },
  { k: 't', label: 'Top leadership', color: 'var(--series-b)' },
];
const short = (n) => n.replace(', Forestry and Fishing', ' and Fishing').replace(' and Telecommunications', '').replace(', Scientific and Technical Services', ' and Technical').replace(', Gas, Water and Waste Services', ' and Utilities').replace(', Hiring and Real Estate Services', ' and Real Estate').replace(' and Support Services', ' Services').replace(' and Social Assistance', ' and Social Help').replace(', Postal and Warehousing', ' and Logistics').replace(' and Safety', '').replace(' and Food Services', ' and Food').replace(' and Recreation Services', ' and Recreation').replace(' and Insurance Services', ' and Insurance').replace(' and Training', '');

function Row({ y, label, vals, L, R, onHover, strong }) {
  const x = (v) => L + (v / 100) * (R - L);
  const xs = LEVELS.map((l) => vals[l.k]).filter((v) => v != null);
  return (
    <g onMouseEnter={onHover}>
      <rect x={0} y={y - 14} width={R + 10} height={28} fill="transparent" />
      <text x={0} y={y + 5} fill={strong ? 'var(--ink)' : 'var(--ink-3)'} fontSize="14" fontWeight={strong ? 600 : 400}>{label}</text>
      {xs.length > 1 && <line x1={x(Math.min(...xs))} x2={x(Math.max(...xs))} y1={y} y2={y} stroke="var(--line-2)" strokeWidth="3" strokeLinecap="round" />}
      {LEVELS.map((l) => vals[l.k] != null && (l.ring
        ? <circle key={l.k} cx={x(vals[l.k])} cy={y} r={6} fill="var(--panel)" stroke={l.color} strokeWidth="3" />
        : <circle key={l.k} cx={x(vals[l.k])} cy={y} r={7} fill={l.color} stroke="var(--panel)" strokeWidth="2" />))}
    </g>
  );
}

export function IndustryChart() {
  const data = useData('/data/wgea.json');
  const [tip, setTip] = useState(null);
  const rows = useMemo(() => {
    if (!data) return [];
    return data.divs.map((d) => ({ name: d.name, n: d.employers, s: pct(d.sW, d.sM), m: pct(d.mW, d.mM), t: pct(d.tW, d.tM) })).sort((a, b) => b.s - a.s);
  }, [data]);
  if (!data) return <div className="chart-card" style={{ minHeight: 600 }} aria-busy="true" />;
  const tot = data.total;
  const all = { s: pct(tot.sW, tot.sM), m: pct(tot.mW, tot.mM), t: pct(tot.tW, tot.tM) };
  const W = 900, L = 250, R = 880, RH = 30, T = 46;
  const H = T + RH * (rows.length + 1.5) + 30;
  const x = (v) => L + (v / 100) * (R - L);
  return (
    <div className="chart-card">
      <div className="chart-head"><div className="chart-title">Women’s share at each level, by industry</div>
        <div className="legend">{LEVELS.map((l) => <span key={l.k}><i style={l.ring ? { background: 'transparent', border: `2px solid ${l.color}` } : { background: l.color }} />{l.label}</span>)}</div></div>
      <div style={{ position: 'relative' }} onMouseLeave={() => setTip(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Dot chart: women's share of staff, managers and top leadership in each industry">
          {[0, 25, 50, 75, 100].map((v) => <g key={v} className="axis"><line x1={x(v)} x2={x(v)} y1={T - 20} y2={H - 30} strokeDasharray={v === 50 ? '0' : '2 4'} stroke={v === 50 ? 'var(--line-2)' : undefined} /><text x={x(v)} y={T - 28} textAnchor="middle">{v}%</text></g>)}
          <Row y={T} label="All large employers" vals={all} L={L} R={R} strong onHover={() => setTip({ y: T, r: { name: 'All reporting employers', n: data.meta.employers, ...all } })} />
          {rows.map((r, i) => <Row key={r.name} y={T + RH * (i + 1.5)} label={short(r.name)} vals={r} L={L} R={R} onHover={() => setTip({ y: T + RH * (i + 1.5), r })} />)}
          <text x={(L + R) / 2} y={H - 4} textAnchor="middle" fill="var(--faint)" fontSize="13">Share who are women</text>
        </svg>
        {tip && (
          <div className="tooltip" style={{ left: `${(x(tip.r.t ?? 50) / W) * 100}%`, top: `${(tip.y / H) * 100}%`, transform: 'translate(-50%, calc(-100% - 14px))' }}>
            <div className="t">{tip.r.name}</div>
            <div>Staff {tip.r.s.toFixed(0)}% · Managers {tip.r.m.toFixed(0)}% · Top {tip.r.t.toFixed(0)}% women</div>
            <div className="faint" style={{ fontSize: 12 }}>{tip.r.n.toLocaleString()} employers</div>
          </div>
        )}
      </div>
      <div className="chart-note">Private-sector employers with 100 or more staff, 2024–25 reporting year. Top leadership: CEOs, heads of business, key management personnel and other executives. Sorted by women’s share of staff.</div>
      <details className="data-table"><summary>Show the numbers</summary>
        <table><thead><tr><th>Industry</th><th>Employers</th><th>Staff</th><th>Managers</th><th>Top</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.name}><td>{r.name}</td><td>{r.n}</td><td>{r.s.toFixed(1)}%</td><td>{r.m.toFixed(1)}%</td><td>{r.t.toFixed(1)}%</td></tr>)}</tbody></table>
      </details>
    </div>
  );
}

export function EmployerLookup() {
  const data = useData('/data/wgea.json');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState('Commonwealth Bank Of Australia');
  if (!data) return <div className="chart-card" style={{ minHeight: 300 }} aria-busy="true" />;
  const emps = [...data.emps].sort((a, b) => a.name.localeCompare(b.name));
  const matches = q.length > 1 ? emps.filter((e) => e.name.toLowerCase().includes(q.toLowerCase())).slice(0, 8) : [];
  const e = emps.find((x) => x.name === sel) || emps[0];
  const d = data.divs[e.div];
  const ev = { s: pct(e.sW, e.sM), m: pct(e.mW, e.mM), t: pct(e.tW, e.tM) };
  const dv = { s: pct(d.sW, d.sM), m: pct(d.mW, d.mM), t: pct(d.tW, d.tM) };
  const W = 900, L = 250, R = 880, H = 130;
  const tops = e.tW + e.tM;
  return (
    <div className="chart-card">
      <div className="chart-head">
        <div className="chart-title">Look up an employer</div>
        <div style={{ position: 'relative', flex: '0 1 380px' }}>
          <label className="sr-table" htmlFor="emp-q">Search employers</label>
          <input id="emp-q" className="search" placeholder={`Search ${emps.length} of Australia’s biggest employers…`} value={q} onChange={(ev2) => setQ(ev2.target.value)} autoComplete="off" />
          {matches.length > 0 && (
            <ul role="listbox" style={{ position: 'absolute', zIndex: 6, top: '100%', left: 0, right: 0, margin: '6px 0 0', padding: 6, listStyle: 'none', background: '#0a1220', border: '1px solid var(--line-2)', borderRadius: 12 }}>
              {matches.map((m) => <li key={m.name}><button className="pill" style={{ border: 0, width: '100%', textAlign: 'left', borderRadius: 8 }} onClick={() => { setSel(m.name); setQ(''); }}>{m.name}</button></li>)}
            </ul>
          )}
        </div>
      </div>
      <div className="pills" style={{ marginBottom: 16 }}>
        {['Commonwealth Bank Of Australia', 'Woolworths Group', 'Qantas Airways', 'University Of Sydney', 'Ramsay Health Care Australia', 'Bunnings Group'].map((n) => <button key={n} className="pill" aria-pressed={sel === n} onClick={() => setSel(n)}>{n.replace(' Of Australia', '').replace(' Australia', '')}</button>)}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label={`${e.name} compared with its industry`}>
        {[0, 25, 50, 75, 100].map((v) => <g key={v} className="axis"><line x1={L + (v / 100) * (R - L)} x2={L + (v / 100) * (R - L)} y1={14} y2={H - 26} /><text x={L + (v / 100) * (R - L)} y={H - 6} textAnchor="middle">{v}%</text></g>)}
        <Row y={36} label={e.name.length > 30 ? e.name.slice(0, 29) + '…' : e.name} vals={ev} L={L} R={R} strong onHover={() => {}} />
        <Row y={76} label={`${short(d.name)} average`} vals={dv} L={L} R={R} onHover={() => {}} />
      </svg>
      <div className="legend" style={{ marginTop: 8 }}>{LEVELS.map((l) => <span key={l.k}><i style={l.ring ? { background: 'transparent', border: `2px solid ${l.color}` } : { background: l.color }} />{l.label}</span>)}</div>
      <p className="lede" style={{ fontSize: 16, marginTop: 16 }}>
        At <strong>{e.name}</strong>, women are {ev.s.toFixed(0)}% of non-manager staff, {ev.m.toFixed(0)}% of managers
        {tops ? <> and {ev.t.toFixed(0)}% of top leadership ({e.tW} of {tops} people).</> : <>. It reported no top-leadership roles separately, which usually means they sit with a parent company.</>}
      </p>
      <div className="chart-note">Employers with 5,000 or more staff that reported to WGEA for 2024–25. Names are legal entity names, which aren’t always the brand you know.</div>
    </div>
  );
}
