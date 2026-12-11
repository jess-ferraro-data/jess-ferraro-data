import Link from 'next/link';

export default function BehindTheData({ intro, steps, sources }) {
  return (
    <section className="section" aria-labelledby="btd">
      <h2 id="btd" className="h2">Behind the data</h2>
      <p className="lede" style={{ margin: '12px 0 28px', maxWidth: 720 }}>{intro}</p>
      <div className="btd-grid">
        {steps.map((s, i) => (
          <div className="card" key={s.title}>
            <div className="label">{i + 1}</div>
            <div className="h">{s.title}</div>
            <p>{s.body}</p>
            {s.rows && <div className="rows">{s.rows}</div>}
          </div>
        ))}
      </div>
      <div className="small-print">
        {sources}
      </div>
      <Link href="/writing/data-quality/" style={{ display: 'inline-block', marginTop: 20, fontSize: 16, color: 'var(--accent)' }}>Read more in What data quality is, and isn’t →</Link>
    </section>
  );
}
