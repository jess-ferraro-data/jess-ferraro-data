'use client';
import { useMemo, useState } from 'react';
import { useData } from '@/lib/useData';

const GAPS = [{ k: 3, label: '3+ years' }, { k: 5, label: '5+ years' }, { k: 99, label: 'Not since 2017' }];
const RECENT = 5; // demand window: the last five years of listings
const TOP = 12;

export default function PickList() {
  const data = useData('/data/community.json');
  const [region, setRegion] = useState(0);
  const [gap, setGap] = useState(5);
  const picks = useMemo(() => {
    if (!data) return [];
    const last = data.y1 - data.y0;
    return data.shows.map((s) => {
      const here = s.s.filter((d) => d[1] === region);
      const lastHere = here.length ? Math.max(...here.map((d) => d[0])) : null;
      const elsewhere = s.s.filter((d) => d[1] !== region && d[0] > last - RECENT).reduce((a, d) => a + d[2], 0);
      const regions = new Set(s.s.filter((d) => d[1] !== region && d[0] > last - RECENT).map((d) => d[1])).size;
      return { t: s.t, bw: s.bw, lastHere: lastHere === null ? null : data.y0 + lastHere, elsewhere, regions };
    }).filter((p) => p.elsewhere > 0 && (p.lastHere === null || (gap < 99 && data.y1 - p.lastHere >= gap)))
      .sort((a, b) => b.elsewhere - a.elsewhere || b.regions - a.regions).slice(0, TOP);
  }, [data, region, gap]);
  if (!data) return <div className="chart-card" style={{ minHeight: 560 }} aria-busy="true" />;
  const max = Math.max(1, ...picks.map((p) => p.elsewhere));
  const name = data.regions[region];
  return (
    <div className="chart-card">
      <div className="chart-head"><div className="chart-title">Popular elsewhere, not done near you lately</div></div>
      <div className="label" style={{ color: 'var(--faint)', marginBottom: 8 }}>Your region</div>
      <div className="pills" style={{ marginBottom: 16 }} role="group" aria-label="Choose a region">
        {data.regions.map((r, i) => <button key={r} className="pill" aria-pressed={region === i} onClick={() => setRegion(i)}>{r}</button>)}
      </div>
      <div className="label" style={{ color: 'var(--faint)', marginBottom: 8 }}>Not staged there for</div>
      <div className="pills" style={{ marginBottom: 22 }} role="group" aria-label="How long since it was staged in your region">
        {GAPS.map((g) => <button key={g.k} className="pill" aria-pressed={gap === g.k} onClick={() => setGap(g.k)}>{g.label}</button>)}
      </div>
      <ol style={{ listStyle: 'none', margin: 0, padding: 0 }} aria-live="polite">
        {picks.map((p, i) => (
          <li key={p.t} style={{ display: 'grid', gridTemplateColumns: 'minmax(150px, 34%) 1fr', gap: '6px 16px', alignItems: 'center', padding: '9px 0', borderTop: i ? '1px solid var(--line)' : 0 }}>
            <div style={{ fontSize: 15 }}><span className="faint" style={{ fontFamily: 'var(--mono)', fontSize: 12, marginRight: 8 }}>{String(i + 1).padStart(2, '0')}</span>{p.t}</div>
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px 10px', minWidth: 0 }}>
              <div style={{ height: 14, width: `${(p.elsewhere / max) * 62}%`, minWidth: 4, background: i === 0 ? 'var(--accent)' : 'var(--series-a)', borderRadius: 4, flex: 'none' }} />
              <span style={{ fontSize: 13, color: 'var(--ink-3)' }}>
                {p.elsewhere} elsewhere · {p.lastHere ? `last here ${p.lastHere}` : 'not listed here'}
              </span>
            </div>
          </li>
        ))}
        {!picks.length && <li className="muted">Nothing matches. Try a shorter gap.</li>}
      </ol>
      <div className="chart-note">Bars: community productions of each musical in other regions, {data.y1 - RECENT + 1}–{data.y1}. Recent productions elsewhere are a sign the rights are available and audiences are coming. “Last here” is the latest listed production in {name}.</div>
    </div>
  );
}
