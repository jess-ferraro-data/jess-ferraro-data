'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import map from './map.json';
import { useData, useReducedMotion } from '@/lib/useData';

const START = 1950 * 12;
const END = 2026 * 12 + 11;
const FADE = 14; // months an arc stays visible
const ORDER = ['S', 'M', 'B', 'A', 'P', 'C', 'H', 'D'];
const COLOR = { 1: 'var(--series-b)', 0: 'var(--series-a)' };

function arcPath(a, b) {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const bend = Math.min(90, len * 0.35);
  return `M${a.x},${a.y} Q${mx - (dy / len) * bend},${my + (dx / len) * bend} ${b.x},${b.y}`;
}
const fmt = (t) => new Date(Math.floor(t / 12), t % 12, 1).toLocaleDateString('en-AU', { month: 'short', year: 'numeric' });

export default function TourMap() {
  const data = useData('/data/tours.json');
  const reduced = useReducedMotion();
  const [t, setT] = useState(END);
  const [playing, setPlaying] = useState(false);
  const [filter, setFilter] = useState('all');
  const [hover, setHover] = useState(null);
  const raf = useRef();
  const started = useRef(false);

  // events: each arrival (including openings) with absolute month
  const events = useMemo(() => {
    if (!data) return [];
    const out = [];
    for (const p of data.prods) {
      if (filter === 'aus' && !p.a) continue;
      if (filter === 'imp' && p.a) continue;
      const s = p.y * 12 + (p.m - 1);
      const origin = Object.keys(p.c).find((k) => p.c[k] === 0);
      for (const [c, o] of Object.entries(p.c)) out.push({ t: s + o, c, from: origin, open: o === 0, a: p.a, title: p.t, wait: o });
    }
    return out.sort((a, b) => a.t - b.t);
  }, [data, filter]);

  // autoplay once when the map scrolls into view
  const box = useRef();
  useEffect(() => {
    if (!data || reduced || started.current) return;
    const el = box.current;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) { started.current = true; setT(START); setPlaying(true); }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [data, reduced]);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const step = (now) => {
      const dt = now - last;
      if (dt > 45) {
        last = now;
        setT((v) => {
          if (v >= END) { setPlaying(false); return END; }
          return v + 1;
        });
      }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [playing]);

  const totals = useMemo(() => {
    const tot = Object.fromEntries(ORDER.map((k) => [k, { arr: 0, open: 0 }]));
    for (const e of events) { if (e.t > t) break; tot[e.c][e.open ? 'open' : 'arr'] += 1; }
    return tot;
  }, [events, t]);

  const live = events.filter((e) => !e.open && e.t <= t && e.t > t - FADE);
  const recentOpen = events.filter((e) => e.open && e.t <= t && e.t > t - FADE);
  const maxR = 26;
  const scale = (n) => 4 + Math.sqrt(n) * 1.6;
  const year = Math.floor(t / 12);
  const latest = [...live, ...recentOpen].sort((a, b) => b.t - a.t).slice(0, 4);

  return (
    <div className="chart-card" ref={box}>
      <div className="chart-head">
        <div className="chart-title">Shows arriving, city by city</div>
        <div className="pills" role="group" aria-label="Filter productions">
          {[['all', 'All touring productions'], ['aus', 'Australian-made'], ['imp', 'Imports']].map(([k, l]) => (
            <button key={k} className="pill" aria-pressed={filter === k} onClick={() => setFilter(k)}>{l}</button>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start' }}>
        <div style={{ flex: '999 1 480px', minWidth: 0, position: 'relative' }}>
          <svg viewBox={`0 0 ${map.w} ${map.h}`} role="img" aria-label={`Map of Australia showing touring musicals arriving in each capital city up to ${year}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
            <g>
              {map.states.map((s) => <path key={s.name} d={s.d} fill="#142236" stroke="#2a3b51" strokeWidth="1" />)}
            </g>
            <g fill="none" strokeLinecap="round">
              {live.map((e, i) => {
                const a = map.cities[e.from], b = map.cities[e.c];
                const age = (t - e.t) / FADE;
                return (
                  <path key={e.title + e.c + e.t + i} d={arcPath(a, b)} stroke={COLOR[e.a]} strokeWidth={2} opacity={1 - age} pathLength="1"
                    strokeDasharray="1" strokeDashoffset={reduced ? 0 : Math.max(0, 1 - age * 4)} />
                );
              })}
            </g>
            <g>
              {ORDER.map((k) => {
                const c = map.cities[k];
                const n = totals[k].arr + totals[k].open;
                const r = Math.min(maxR, scale(n));
                const fresh = [...live, ...recentOpen].some((e) => e.c === k && t - e.t < 3);
                return (
                  <g key={k} transform={`translate(${c.x},${c.y})`} onMouseEnter={() => setHover(k)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(k)} onBlur={() => setHover(null)} tabIndex={0} role="button" aria-label={`${c.name}: ${totals[k].open} openings, ${totals[k].arr} arrivals by ${year}`}>
                    <circle r={r + 10} fill="transparent" />
                    {fresh && !reduced && <circle r={r + 6} fill="none" stroke="var(--accent)" strokeOpacity="0.6" />}
                    <circle r={r} fill="var(--accent)" fillOpacity={0.22} stroke="var(--accent)" strokeWidth="2" />
                    <text x={['P', 'A', 'B'].includes(k) ? -r - 6 : r + 6} y={k === 'C' ? 16 : 4} textAnchor={['P', 'A', 'B'].includes(k) ? 'end' : 'start'} fill="var(--ink-3)" fontSize="14" fontFamily="var(--sans)" paintOrder="stroke" stroke="var(--panel)" strokeWidth="4">{c.name}</text>
                  </g>
                );
              })}
            </g>
            <text x={20} y={map.h - 24} fill="var(--ink)" fontFamily="var(--serif)" fontSize="56" opacity="0.9">{year}</text>
          </svg>
          {hover && (
            <div className="tooltip" style={{ left: `${(map.cities[hover].x / map.w) * 100}%`, top: `${(map.cities[hover].y / map.h) * 100}%`, transform: 'translate(-50%, calc(-100% - 22px))' }}>
              <div className="t">{map.cities[hover].name}, by {year}</div>
              <div>{totals[hover].open} touring productions opened here</div>
              <div>{totals[hover].arr} arrived from another city</div>
            </div>
          )}
        </div>
        <div style={{ flex: '1 1 220px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="legend" style={{ flexDirection: 'column', gap: 8 }}>
            <span><i style={{ background: 'var(--series-a)' }} />Imported show on the move</span>
            <span><i style={{ background: 'var(--series-b)' }} />Australian-made show on the move</span>
            <span><i style={{ background: 'transparent', border: '2px solid var(--accent)' }} />Circle size: productions so far</span>
          </div>
          <div aria-live="polite" style={{ minHeight: 120 }}>
            <div className="mono faint" style={{ marginBottom: 6 }}>{fmt(t)}</div>
            {latest.length === 0 && <div className="muted" style={{ fontSize: 14 }}>Quiet month.</div>}
            {latest.map((e, i) => (
              <div key={i} style={{ fontSize: 14, lineHeight: 1.45, color: 'var(--ink-3)', marginBottom: 6 }}>
                <span style={{ color: COLOR[e.a] }}>●</span> <strong style={{ color: 'var(--ink)', fontWeight: 500 }}>{e.title}</strong>{' '}
                {e.open ? `opens in ${map.cities[e.c].name}` : `reaches ${map.cities[e.c].name} after ${e.wait} months`}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginTop: 12 }}>
        <button className="btn btn-ghost" style={{ padding: '8px 16px' }} onClick={() => { if (t >= END) setT(START); setPlaying((p) => !p); }} aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? 'Pause' : t >= END ? 'Replay' : 'Play'}
        </button>
        <input className="range" type="range" min={START} max={END} value={t} aria-label="Month" aria-valuetext={fmt(t)}
          onChange={(e) => { setPlaying(false); setT(+e.target.value); }} />
      </div>
      <div className="chart-note">Capital cities only. A production counts as touring once it plays two or more capitals; each line is one arrival. Source: AusStage, professional musicals 1950–2026.</div>
    </div>
  );
}
