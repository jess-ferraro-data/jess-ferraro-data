'use client';
import { useData } from '@/lib/useData';

const ROWS = ['S', 'M', 'B', 'A', 'P', 'C', 'H', 'D'];

export default function ReachMini() {
  const data = useData('/data/tours.json');
  const W = 700, L = 96, R = 640, RH = 26;
  return (
    <svg viewBox={`0 0 ${W} ${RH * 8 + 6}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Share of touring musicals that reached each capital city">
      {ROWS.map((k, i) => {
        const s = data?.summary[k];
        const y = i * RH + 14;
        return (
          <g key={k}>
            <text x={0} y={y + 5} fill="var(--muted)" fontSize="13" fontFamily="var(--sans)">{s?.name ?? ''}</text>
            <rect x={L} y={y - 7} height={14} rx={4} width={s ? s.reach * (R - L) : 0} fill="var(--accent)" fillOpacity={i < 2 ? 0.9 : 0.45} style={{ transition: 'width .8s' }} />
            {s && <text x={L + s.reach * (R - L) + 8} y={y + 5} fill="var(--ink-3)" fontSize="12">{Math.round(s.reach * 100)}%</text>}
          </g>
        );
      })}
    </svg>
  );
}
