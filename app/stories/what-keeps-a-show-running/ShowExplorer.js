'use client';
import { useMemo, useState } from 'react';
import { scaleLinear, scaleTime } from 'd3-scale';
import { line, curveMonotoneX } from 'd3-shape';
import { useData } from '@/lib/useData';

const PRESETS = ['The Phantom of the Opera', 'Hamilton', 'Wicked', 'The Lion King', 'Rent', 'Come From Away'];
const W = 900, H = 300, P = { l: 56, r: 16, t: 16, b: 30 };

export default function ShowExplorer() {
  const shows = useData('/data/broadway-shows.json');
  const [name, setName] = useState('Hamilton');
  const [q, setQ] = useState('');
  const [hi, setHi] = useState(null);
  const names = useMemo(() => (shows ? Object.keys(shows).sort((a, b) => a.localeCompare(b)) : []), [shows]);
  const matches = q.length > 1 ? names.filter((n) => n.toLowerCase().includes(q.toLowerCase())).slice(0, 8) : [];
  const s = shows?.[name];
  const m = useMemo(() => {
    if (!s) return null;
    const pts = s.m.map((d, i) => ({ d: new Date(d + '-15'), g: s.g[i], c: s.c[i], p: s.p[i] }));
    // break the line where a show went dark for more than two months (e.g. the 2020-21 shutdown)
    const withGaps = pts.flatMap((p, i) => (i && p.d - pts[i - 1].d > 70 * 864e5 ? [null, p] : [p]));
    const x = scaleTime().domain([pts[0].d, pts.at(-1).d]).range([P.l, W - P.r]);
    const y = scaleLinear().domain([0, Math.max(...pts.map((p) => p.g)) * 1.1]).nice().range([H - P.b, P.t]);
    return { pts, x, y, ln: line().defined((p) => p !== null).x((p) => x(p.d)).y((p) => y(p.g)).curve(curveMonotoneX)(withGaps) };
  }, [s]);
  const best = m && m.pts.reduce((a, b) => (b.g > a.g ? b : a));
  const avgCap = m && Math.round(m.pts.reduce((a, b) => a + b.c, 0) / m.pts.length);

  return (
    <div className="chart-card">
      <div className="chart-head">
        <div className="chart-title">Pick a show</div>
        <div style={{ position: 'relative', flex: '0 1 360px' }}>
          <label className="sr-table" htmlFor="show-q">Search Broadway shows</label>
          <input id="show-q" className="search" placeholder={`Search ${names.length.toLocaleString()} runs…`} value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
          {matches.length > 0 && (
            <ul role="listbox" style={{ position: 'absolute', zIndex: 6, top: '100%', left: 0, right: 0, margin: '6px 0 0', padding: 6, listStyle: 'none', background: '#0a1220', border: '1px solid var(--line-2)', borderRadius: 12 }}>
              {matches.map((n) => (
                <li key={n}><button className="pill" style={{ border: 0, width: '100%', textAlign: 'left', borderRadius: 8 }} onClick={() => { setName(n); setQ(''); }}>{n}</button></li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="pills" style={{ marginBottom: 16 }}>
        {PRESETS.filter((n) => !shows || shows[n]).map((n) => <button key={n} className="pill" aria-pressed={name === n} onClick={() => setName(n)}>{n}</button>)}
      </div>
      {m && (
        <>
          <div className="stat-row" style={{ marginBottom: 20 }}>
            <div className="stat"><div className="v">{(s.m.length / 12).toFixed(1)}</div><div className="k">years of grosses in the data</div></div>
            <div className="stat"><div className="v">${(best.g / 1000).toFixed(2)}m</div><div className="k">best average week ({best.d.toLocaleDateString('en-AU', { month: 'short', year: 'numeric' })})</div></div>
            <div className="stat"><div className="v">{avgCap}%</div><div className="k">average share of seats sold</div></div>
          </div>
          <div style={{ position: 'relative' }} onMouseLeave={() => setHi(null)}>
            <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label={`Average weekly gross for ${name}, by month`}
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const d = m.x.invert(((e.clientX - r.left) / r.width) * W);
                setHi(m.pts.reduce((a, b) => (Math.abs(b.d - d) < Math.abs(a.d - d) ? b : a)));
              }}>
              {m.y.ticks(4).map((t) => <g key={t} className="grid"><line x1={P.l} x2={W - P.r} y1={m.y(t)} y2={m.y(t)} /><text x={P.l - 8} y={m.y(t) + 4} textAnchor="end" fill="var(--faint)" fontSize="12">${(t / 1000).toFixed(1)}m</text></g>)}
              {m.x.ticks(6).map((t) => <text key={+t} x={m.x(t)} y={H - 8} textAnchor="middle" fill="var(--faint)" fontSize="12">{t.getFullYear()}</text>)}
              <path d={m.ln} fill="none" stroke="var(--accent)" strokeWidth="2" />
              {hi && <><line x1={m.x(hi.d)} x2={m.x(hi.d)} y1={P.t} y2={H - P.b} stroke="var(--ink-3)" /><circle cx={m.x(hi.d)} cy={m.y(hi.g)} r={5} fill="var(--accent)" stroke="var(--panel)" strokeWidth="2" /></>}
            </svg>
            {hi && (
              <div className="tooltip" style={{ left: `${(m.x(hi.d) / W) * 100}%`, top: 0, transform: `translate(${m.x(hi.d) > W * 0.65 ? 'calc(-100% - 10px)' : '10px'}, 0)` }}>
                <div className="t">{hi.d.toLocaleDateString('en-AU', { month: 'long', year: 'numeric' })}</div>
                <div>${(hi.g / 1000).toFixed(2)}m average week</div>
                <div>{hi.c}% of seats sold · ${hi.p} average ticket</div>
              </div>
            )}
          </div>
          <div className="chart-note">Average weekly gross for each month, in October 2026 US dollars. Gaps are months the show was dark, including the 2020–21 shutdown. Average ticket price is in dollars of the day.</div>
        </>
      )}
    </div>
  );
}
