'use client';
import { useState } from 'react';
import { useData } from '@/lib/useData';

const N = 15;

export default function TopShows() {
  const data = useData('/data/community.json');
  const [tip, setTip] = useState(null);
  if (!data) return <div className="chart-card" style={{ minHeight: 520 }} aria-busy="true" />;
  const top = data.shows.slice(0, N);
  const max = top[0].n;
  const W = 900, L = 300, R = 850, RH = 30, T = 6;
  const H = T + RH * N + 26;
  const x = (v) => L + (v / max) * (R - L);
  const ticks = [0, 20, 40, 60].filter((t) => t <= max);
  return (
    <div className="chart-card">
      <div className="chart-head"><div className="chart-title">The most-staged musicals in Australian community theatre, 2017–2026</div></div>
      <div style={{ position: 'relative' }} onMouseLeave={() => setTip(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label={`Bar chart of the ${N} musicals most often staged by community companies. ${top[0].t} leads with ${top[0].n} productions.`}>
          {ticks.map((t) => <g key={t} className="axis"><line x1={x(t)} x2={x(t)} y1={T} y2={H - 24} /><text x={x(t)} y={H - 6} textAnchor="middle">{t}</text></g>)}
          {top.map((s, i) => {
            const cy = T + RH * i + RH / 2;
            return (
              <g key={s.t} onMouseEnter={() => setTip({ s, cy })}>
                <text x={L - 12} y={cy + 5} textAnchor="end" fill="var(--ink-3)" fontSize="14">{s.t}</text>
                <rect x={L} y={cy - 9} width={Math.max(2, x(s.n) - L)} height={18} rx={4} fill={i === 0 ? 'var(--accent)' : 'var(--series-a)'} />
                <text x={x(s.n) + 6} y={cy + 5} fill="var(--ink)" fontSize="13">{s.n}</text>
                <rect x={0} y={cy - RH / 2} width={W} height={RH} fill="transparent" />
              </g>
            );
          })}
        </svg>
        {tip && (
          <div className="tooltip" style={{ left: `${(x(tip.s.n) / W) * 100}%`, top: `${(tip.cy / H) * 100}%`, transform: 'translate(12px, -50%)' }}>
            <div className="t">{tip.s.t}</div>
            <div>{tip.s.n} community productions listed, 2017–2026</div>
            <div>{new Set(tip.s.s.map((d) => d[1])).size} of {data.regions.length} regions</div>
            {tip.s.bw && <div>Longest Broadway run: {tip.s.bw} years</div>}
          </div>
        )}
      </div>
      <div className="chart-note">Productions by community and amateur companies listed in Stage Whispers’ annual season round-ups. Junior and youth editions are not counted. 2020 and 2021 include seasons that were announced but cancelled.</div>
      <details className="data-table"><summary>Show the numbers</summary>
        <table><thead><tr><th>Musical</th><th>Productions</th><th>Regions</th></tr></thead>
          <tbody>{top.map((s) => <tr key={s.t}><td>{s.t}</td><td>{s.n}</td><td>{new Set(s.s.map((d) => d[1])).size}</td></tr>)}</tbody></table>
      </details>
    </div>
  );
}
