'use client';
import { useState } from 'react';
import { useData } from '@/lib/useData';

const PICKS = ['Mamma Mia!', 'Come From Away', 'School of Rock', 'Wicked', '& Juliet', 'Frozen', 'The Phantom of the Opera', 'Les Misérables'];

export default function Arrivals() {
  const data = useData('/data/community.json');
  const [tip, setTip] = useState(null);
  if (!data) return <div className="chart-card" style={{ minHeight: 380 }} aria-busy="true" />;
  const years = Array.from({ length: data.y1 - data.y0 + 1 }, (_, i) => data.y0 + i);
  const rows = PICKS.map((t) => data.shows.find((s) => s.t === t)).filter(Boolean).map((s) => {
    const by = years.map((_, i) => s.s.filter((d) => d[0] === i).reduce((a, d) => a + d[2], 0));
    return { t: s.t, by };
  });
  const W = 900, L = 230, R = 880, RH = 40, T = 8;
  const H = T + RH * rows.length + 28;
  const cw = (R - L) / years.length;
  const cx = (i) => L + cw * i + cw / 2;
  const r = (n) => (n ? 4 + Math.sqrt(n) * 4.2 : 0);
  return (
    <div className="chart-card">
      <div className="chart-head"><div className="chart-title">Shows arrive in waves when the rights open up</div></div>
      <div style={{ position: 'relative' }} onMouseLeave={() => setTip(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Dot chart of community productions per year for eight musicals, 2017 to 2026. Come From Away appears from 2024, and Mamma Mia! disappears in 2023 and 2024.">
          {years.map((y, i) => <text key={y} x={cx(i)} y={H - 6} textAnchor="middle" fill="var(--faint)" fontSize="12">{y}</text>)}
          {rows.map((row, j) => {
            const cy = T + RH * j + RH / 2;
            return (
              <g key={row.t}>
                <line x1={L} x2={R} y1={cy} y2={cy} stroke="var(--line)" />
                <text x={L - 12} y={cy + 5} textAnchor="end" fill="var(--ink-3)" fontSize="14">{row.t}</text>
                {row.by.map((n, i) => n > 0 && (
                  <circle key={i} cx={cx(i)} cy={cy} r={r(n)} fill="var(--accent)" fillOpacity={0.85} stroke="var(--panel)" strokeWidth="2"
                    onMouseEnter={() => setTip({ t: row.t, y: years[i], n, x: cx(i), y0: cy })} />
                ))}
              </g>
            );
          })}
        </svg>
        {tip && (
          <div className="tooltip" style={{ left: `${(tip.x / W) * 100}%`, top: `${(tip.y0 / H) * 100}%`, transform: tip.x > W * 0.7 ? 'translate(calc(-100% - 14px), -50%)' : 'translate(14px, -50%)' }}>
            <div className="t">{tip.t}, {tip.y}</div>
            <div>{tip.n} community production{tip.n === 1 ? '' : 's'}</div>
          </div>
        )}
      </div>
      <div className="chart-note">Dot size shows the number of community productions listed that year. Gaps usually mean the amateur rights were held back, often while a professional production was touring.</div>
      <details className="data-table"><summary>Show the numbers</summary>
        <table><thead><tr><th>Musical</th>{years.map((y) => <th key={y}>{y}</th>)}</tr></thead>
          <tbody>{rows.map((row) => <tr key={row.t}><td>{row.t}</td>{row.by.map((n, i) => <td key={i}>{n || ''}</td>)}</tr>)}</tbody></table>
      </details>
    </div>
  );
}
