'use client';
import { useState } from 'react';
import { useData } from '@/lib/useData';

export default function CapacityBars() {
  const data = useData('/data/broadway-summary.json');
  const [tip, setTip] = useState(null);
  if (!data) return <div className="chart-card" style={{ minHeight: 320 }} aria-busy="true" />;
  const W = 900, L = 120, R = 860, RH = 62, T = 10;
  const H = T + RH * data.bands.length + 30;
  const x = (v) => L + v * (R - L) / 0.4;
  return (
    <div className="chart-card">
      <div className="chart-head"><div className="chart-title">A strong start is the best predictor of a long run</div></div>
      <div style={{ position: 'relative' }} onMouseLeave={() => setTip(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Share of Broadway shows that ran at least a year, by how full the theatre was in their first eight weeks">
          {[0, 0.1, 0.2, 0.3, 0.4].map((v) => <g key={v} className="axis"><line x1={x(v)} x2={x(v)} y1={T} y2={H - 30} /><text x={x(v)} y={H - 10} textAnchor="middle">{v * 100}%</text></g>)}
          {data.bands.map((b, i) => {
            const cy = T + RH * i + RH / 2;
            return (
              <g key={b.band} onMouseEnter={() => setTip({ b, cy })}>
                <text x={0} y={cy + 5} fill="var(--ink-3)" fontSize="15">{b.band}</text>
                <rect x={L} y={cy - 14} width={x(b.share_year) - L} height={28} rx={4} fill={i === data.bands.length - 1 ? 'var(--accent)' : 'var(--series-a)'} />
                <text x={x(b.share_year) + 8} y={cy + 5} fill="var(--ink)" fontSize="14">{Math.round(b.share_year * 100)}%</text>
                <rect x={0} y={cy - RH / 2} width={W} height={RH} fill="transparent" />
              </g>
            );
          })}
        </svg>
        {tip && (
          <div className="tooltip" style={{ left: '50%', top: `${(tip.cy / H) * 100}%`, transform: 'translate(-50%, -110%)' }}>
            <div className="t">{tip.b.band} full in the first eight weeks</div>
            <div>{tip.b.n} shows · median run {tip.b.median_weeks} weeks</div>
            <div>{Math.round(tip.b.share_year * 100)}% ran for a year or more</div>
          </div>
        )}
      </div>
      <div className="chart-note">Rows: average share of seats sold in a show’s first eight weeks. Bars: share of those shows that went on to play 52 weeks or more. 1,434 productions that opened and closed between 1986 and 2026. Revivals count separately.</div>
      <details className="data-table"><summary>Show the numbers</summary>
        <table><thead><tr><th>First 8 weeks</th><th>Shows</th><th>Median run (weeks)</th><th>Ran a year+</th></tr></thead>
          <tbody>{data.bands.map((b) => <tr key={b.band}><td>{b.band}</td><td>{b.n}</td><td>{b.median_weeks}</td><td>{Math.round(b.share_year * 100)}%</td></tr>)}</tbody></table>
      </details>
    </div>
  );
}
