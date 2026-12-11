'use client';
import { useMemo, useState } from 'react';
import { scaleLinear, scaleTime } from 'd3-scale';
import { line, area, curveMonotoneX } from 'd3-shape';
import { useData } from '@/lib/useData';

export default function BroadwayLine({ height = 300, compact = false }) {
  const data = useData('/data/broadway-summary.json');
  const [hi, setHi] = useState(null);
  const W = 1240, H = height;
  const PAD = useMemo(() => ({ l: compact ? 0 : 44, r: compact ? 0 : 12, t: 16, b: compact ? 8 : 28 }), [compact]);
  const m = useMemo(() => {
    if (!data) return null;
    const pts = data.hero.map(([d, v]) => ({ d: new Date(d), v }));
    const x = scaleTime().domain([pts[0].d, pts.at(-1).d]).range([PAD.l, W - PAD.r]);
    const y = scaleLinear().domain([0, Math.ceil(Math.max(...pts.map((p) => p.v)) / 10) * 10]).range([H - PAD.b, PAD.t]);
    const ln = line().x((p) => x(p.d)).y((p) => y(p.v)).curve(curveMonotoneX)(pts);
    const ar = area().x((p) => x(p.d)).y0(H - PAD.b).y1((p) => y(p.v)).curve(curveMonotoneX)(pts);
    return { pts, x, y, ln, ar };
  }, [data, H, PAD]);
  if (!m) return <div style={{ height: H }} aria-busy="true" />;
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const d = m.x.invert(px);
    let best = 0;
    for (let i = 0; i < m.pts.length; i++) if (Math.abs(m.pts[i].d - d) < Math.abs(m.pts[best].d - d)) best = i;
    setHi(m.pts[best]);
  };
  return (
    <div style={{ position: 'relative' }}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ width: '100%', height: H, display: 'block' }}
        role="img" aria-label="Line chart of Broadway's combined weekly takings from 1985 to December 2026, adjusted for inflation. Takings rise from about 12 million dollars a week in the late 1980s to about 45 million by 2019, drop to zero during the 2020 to 2021 shutdown, then climb back to around 40 million."
        onMouseMove={onMove} onMouseLeave={() => setHi(null)}>
        {m.y.ticks(4).map((t) => (
          <g key={t} className="grid"><line x1={PAD.l} x2={W - PAD.r} y1={m.y(t)} y2={m.y(t)} />
            {!compact && <text x={PAD.l - 8} y={m.y(t) + 4} textAnchor="end" fill="var(--faint)" fontSize="12">${t}m</text>}</g>
        ))}
        <path d={m.ar} fill="var(--accent)" fillOpacity="0.1" />
        <path d={m.ln} fill="none" stroke="var(--accent)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        {!compact && m.x.ticks(8).map((t) => <text key={+t} x={m.x(t)} y={H - 6} textAnchor="middle" fill="var(--faint)" fontSize="12">{t.getFullYear()}</text>)}
        {hi && <line x1={m.x(hi.d)} x2={m.x(hi.d)} y1={PAD.t} y2={H - PAD.b} stroke="var(--ink-3)" strokeWidth="1" vectorEffect="non-scaling-stroke" />}
      </svg>
      {hi && (
        <div className="tooltip" style={{ left: `${(m.x(hi.d) / W) * 100}%`, top: 0, transform: `translate(${m.x(hi.d) > W * 0.7 ? 'calc(-100% - 10px)' : '10px'}, 0)` }}>
          <div className="t">{hi.d.toLocaleDateString('en-AU', { month: 'long', year: 'numeric' })}</div>
          <div>{hi.v > 0 ? `$${hi.v.toFixed(1)}m a week across Broadway` : 'Theatres closed'}</div>
          <div className="faint" style={{ fontSize: 12 }}>13-week average, October 2026 dollars</div>
        </div>
      )}
    </div>
  );
}
