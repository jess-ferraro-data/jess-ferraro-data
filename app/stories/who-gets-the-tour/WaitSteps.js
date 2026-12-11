'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useData } from '@/lib/useData';

const ROWS = ['S', 'M', 'B', 'A', 'P', 'C', 'H', 'D'];
const NAMES = { S: 'Sydney', M: 'Melbourne', B: 'Brisbane', A: 'Adelaide', P: 'Perth', C: 'Canberra', H: 'Hobart', D: 'Darwin' };
const W = 900, L = 110, R = 870, TOP = 16, RH = 38;
const MAXM = 48;

const median = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
function jitter(i) { const x = Math.sin(i * 12.9898) * 43758.5453; return (x - Math.floor(x)) - 0.5; }

const STEPS = [
  { h: 'Where shows open first', p: 'Of 387 productions that toured at least two capitals, 298 (77%) opened in Sydney or Melbourne. Brisbane and Adelaide launched 35 each. Perth launched 11, Darwin none.' },
  { h: 'How long each city waits', p: 'Each dot is a production arriving. Sydney and Melbourne typically wait five or six months for a show that opened in the other. Perth waits ten, Hobart eleven, Darwin a year.' },
  { h: 'The shows that stay east', p: '177 touring productions (46%) only ever played Sydney, Melbourne, Brisbane or Canberra. Only one in four reached Perth, and one in twenty reached Hobart.' },
  { h: 'Do Australian-made musicals travel differently?', p: 'Home-grown shows tour less widely: the typical one plays two capitals, against three for imports. But they reach Canberra twice as often (28% against 14%), and Darwin and Hobart a little more often too.' },
];

export default function WaitSteps() {
  const data = useData('/data/tours.json');
  const [step, setStep] = useState(1);
  const [tip, setTip] = useState(null);
  const refs = useRef([]);

  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setStep(+e.target.dataset.i);
    }, { rootMargin: '-45% 0px -45% 0px' });
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const model = useMemo(() => {
    if (!data) return null;
    const dots = [];
    const waits = Object.fromEntries(ROWS.map((k) => [k, { all: [], 1: [], 0: [] }]));
    data.prods.forEach((p, pi) => {
      for (const [c, o] of Object.entries(p.c)) {
        if (o === 0) continue;
        waits[c].all.push(o); waits[c][p.a].push(o);
        dots.push({ c, o, a: p.a, t: p.t, y: p.y, j: jitter(pi * 7 + c.charCodeAt(0)) });
      }
    });
    const reach = Object.fromEntries(ROWS.map((k) => [k, data.summary[k].reach]));
    const opens = Object.fromEntries(ROWS.map((k) => [k, data.summary[k].opens]));
    const ausN = data.prods.filter((p) => p.a).length, impN = data.prods.length - ausN;
    const reachBy = Object.fromEntries(ROWS.map((k) => [k, {
      1: data.prods.filter((p) => p.a && k in p.c).length / ausN,
      0: data.prods.filter((p) => !p.a && k in p.c).length / impN,
    }]));
    return { dots, waits, reach, opens, reachBy };
  }, [data]);

  const x = (m) => L + (Math.min(m, MAXM) / MAXM) * (R - L);
  const H = TOP + RH * ROWS.length + 44;
  const maxOpen = model ? Math.max(...Object.values(model.opens)) : 1;

  let title = STEPS[step].h, note;
  if (step === 0) note = 'Bars: touring productions that opened in each city.';
  if (step === 1) note = 'Each dot is one production arriving · months after its first Australian opening · 48+ months shown at the edge · ticks mark the median';
  if (step === 2) note = 'Bars: share of the 387 touring productions that ever reached each city.';
  if (step === 3) note = 'Bars: share of each group reaching each city.';

  return (
    <div className="steps">
      <div className="stage">
        <div className="chart-card">
          <div className="chart-head"><div className="chart-title">{title}</div>
            {step === 3 && <div className="legend"><span><i style={{ background: 'var(--series-a)' }} />Imports</span><span><i style={{ background: 'var(--series-b)' }} />Australian-made</span></div>}
          </div>
          <div style={{ position: 'relative' }} onMouseLeave={() => setTip(null)}>
            <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label={title}>
              {step === 1 && [0, 6, 12, 18, 24, 30, 36, 42, 48].map((m) => (
                <g key={m} className="axis"><line x1={x(m)} x2={x(m)} y1={TOP} y2={TOP + RH * ROWS.length} /><text x={x(m)} y={H - 22} textAnchor="middle">{m === 48 ? '48+' : m}</text></g>
              ))}
              {(step === 0 || step === 2 || step === 3) && [0, 0.25, 0.5, 0.75, 1].map((v) => (
                <g key={v} className="axis"><line x1={L + v * (R - L)} x2={L + v * (R - L)} y1={TOP} y2={TOP + RH * ROWS.length} />
                  <text x={L + v * (R - L)} y={H - 22} textAnchor="middle">{step === 0 ? Math.round(v * maxOpen) : `${v * 100}%`}</text></g>
              ))}
              {ROWS.map((k, i) => {
                const cy = TOP + RH * i + RH / 2;
                return (
                  <g key={k}>
                    <text x={0} y={cy + 5} fill="var(--ink-3)" fontSize="14" fontFamily="var(--sans)">{NAMES[k]}</text>
                    {model && step === 0 && <rect x={L} y={cy - 9} height={18} rx={4} width={Math.max(2, (model.opens[k] / maxOpen) * (R - L))} fill="var(--series-a)" style={{ transition: 'width .6s' }} />}
                    {model && step === 0 && <text x={L + (model.opens[k] / maxOpen) * (R - L) + 8} y={cy + 5} fill="var(--ink-3)" fontSize="13">{model.opens[k]}</text>}
                    {model && step === 2 && <rect x={L} y={cy - 9} height={18} rx={4} width={model.reach[k] * (R - L)} fill={['S', 'M', 'B', 'C'].includes(k) ? 'var(--series-a)' : 'var(--series-b)'} style={{ transition: 'width .6s' }} />}
                    {model && step === 2 && <text x={L + model.reach[k] * (R - L) + 8} y={cy + 5} fill="var(--ink-3)" fontSize="13">{Math.round(model.reach[k] * 100)}%</text>}
                    {model && step === 3 && [0, 1].map((g) => (
                      <rect key={g} x={L} y={cy - 10 + g * 11} height={9} rx={3} width={model.reachBy[k][g] * (R - L)} fill={g ? 'var(--series-b)' : 'var(--series-a)'} style={{ transition: 'width .6s' }} />
                    ))}
                    {model && step === 1 && model.waits[k].all.length > 0 && (
                      <line x1={x(median(model.waits[k].all))} x2={x(median(model.waits[k].all))} y1={cy - 15} y2={cy + 15} stroke="var(--ink)" strokeWidth="2" />
                    )}
                  </g>
                );
              })}
              {model && step === 1 && model.dots.map((d, i) => {
                const cy = TOP + RH * ROWS.indexOf(d.c) + RH / 2 + d.j * 18;
                const hi = d.c === 'P';
                return (
                  <circle key={i} cx={x(d.o) + d.j * 4} cy={cy} r={5} fill="var(--accent)" fillOpacity={hi ? 0.9 : 0.3} stroke="var(--panel)" strokeWidth="1"
                    onMouseEnter={() => setTip({ x: x(d.o), y: cy, d })} />
                );
              })}
              {step === 1 && <text x={(L + R) / 2} y={H - 4} textAnchor="middle" fill="var(--faint)" fontSize="13">Months after the first Australian opening</text>}
            </svg>
            {tip && step === 1 && (
              <div className="tooltip" style={{ left: `${(tip.x / W) * 100}%`, top: `${(tip.y / H) * 100}%`, transform: 'translate(-50%, calc(-100% - 12px))' }}>
                <div className="t">{tip.d.t}</div>
                <div>{NAMES[tip.d.c]}, {tip.d.o} months after opening ({tip.d.y} production)</div>
              </div>
            )}
          </div>
          <div className="chart-note">{note}</div>
          {model && (
            <details className="data-table"><summary>Show the numbers</summary>
              <table><thead><tr><th>City</th><th>Openings</th><th>Arrivals</th><th>Median wait (months)</th><th>Reach</th></tr></thead>
                <tbody>{ROWS.map((k) => <tr key={k}><td>{NAMES[k]}</td><td>{model.opens[k]}</td><td>{model.waits[k].all.length}</td><td>{median(model.waits[k].all) ?? '–'}</td><td>{Math.round(model.reach[k] * 100)}%</td></tr>)}</tbody></table>
            </details>
          )}
        </div>
      </div>
      <div className="rail">
        {STEPS.map((s, i) => (
          <button key={i} data-i={i} ref={(el) => (refs.current[i] = el)} className="step" aria-current={step === i ? 'step' : undefined} onClick={() => setStep(i)} style={{ minHeight: i === STEPS.length - 1 ? 0 : '38vh' }}>
            <div className="n">Step {i + 1} of {STEPS.length}</div>
            <div className="h">{s.h}</div>
            <p>{s.p}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
