import Link from 'next/link';
import BroadwayLine from '@/components/BroadwayLine';
import ReachMini from '@/components/ReachMini';
import { stories } from '@/lib/stories';

export default function Home() {
  const [tour, ...rest] = stories;
  return (
    <>
      <section style={{ paddingTop: 56, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap: 48, alignItems: 'end' }}>
        <h1 className="display">Stories hiding in the spreadsheet.</h1>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingBottom: 8 }}>
          <p className="lede" style={{ margin: 0 }}>Data stories you can explore, from musical theatre to who runs Australia’s biggest employers, plus notes on turning messy data into something worth trusting.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link href={tour.href} className="btn btn-primary">Start with a story</Link>
            <Link href="/about/" className="btn btn-ghost">About me</Link>
          </div>
        </div>
      </section>

      <section style={{ position: 'relative', marginTop: 48 }} aria-label="Broadway weekly takings chart">
        <BroadwayLine height={280} compact />
        <div className="card" style={{ position: 'absolute', left: 0, top: 4, padding: '12px 14px', maxWidth: 260, background: 'var(--panel)' }}>
          <div className="mono muted">Broadway, weekly takings</div>
          <div style={{ fontSize: 15, marginTop: 4 }}>Nearly four times bigger in 2019 than 1986, after inflation. Then every theatre went dark for 18 months. Hover to read any week.</div>
        </div>
        <div className="mono faint" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
          <span>1985</span>
          <Link href="/stories/what-keeps-a-show-running/" style={{ color: 'var(--faint)' }}>From What keeps a show running? →</Link>
          <span>2026</span>
        </div>
      </section>

      <section style={{ marginTop: 96 }}>
        <h2 className="h2" style={{ marginBottom: 24 }}>Featured story</h2>
        <Link href={tour.href} className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))', gap: 40, alignItems: 'center', padding: 'clamp(20px, 3vw, 40px)', borderRadius: 20, textDecoration: 'none', color: 'var(--ink)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="label">{tour.label}</div>
            <div className="serif" style={{ fontSize: 44, lineHeight: 1.05 }}>{tour.title}</div>
            <p className="lede" style={{ margin: 0, fontSize: 17 }}>{tour.blurb}</p>
            <div style={{ fontSize: 15, color: 'var(--accent)' }}>Read and explore →</div>
          </div>
          <div style={{ background: 'var(--bg)', borderRadius: 12, padding: 20 }}>
            <ReachMini />
            <div className="mono faint" style={{ marginTop: 8 }}>Share of 387 touring musicals that reached each capital · AusStage</div>
          </div>
        </Link>
      </section>

      <section style={{ marginTop: 72 }}>
        <h2 className="h2" style={{ marginBottom: 24 }}>More stories and notes</h2>
        <div className={rest.length % 2 ? "grid-3" : "grid-4"}>
          {rest.map((s) => (
            <Link key={s.slug} href={s.href} className="card card-link">
              <div className="label">{s.label}</div>
              <div className="title">{s.title}</div>
              <p>{s.blurb}</p>
              <div className="more">Explore →</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid-2" style={{ marginTop: 96 }}>
        <div>
          <h2 className="h2" style={{ marginBottom: 16 }}>How I work</h2>
          <p className="lede" style={{ marginTop: 0 }}>I started out pulling numbers together to answer my boss’s questions. These days I spend a lot of my time on the part nobody sees: cleaning, checking and shaping data so people can trust it.</p>
          <p className="lede">Then I make it easy to read. Most of my day job is building Power BI dashboards that are as useful as they are good to look at.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1, background: 'var(--line)', border: '1px solid var(--line)', borderRadius: 16, overflow: 'hidden', alignSelf: 'start' }}>
          {[['Power BI', 'Dashboards, DAX, custom visuals'], ['Data quality', 'Profiling, cleaning, asset registers'], ['SQL', 'Querying and modelling'], ['Python and R', 'Scraping, analysis, charts']].map(([h, s]) => (
            <div key={h} style={{ background: 'var(--bg)', padding: 22 }}>
              <div className="serif" style={{ fontSize: 22 }}>{h}</div>
              <div className="muted" style={{ fontSize: 14, marginTop: 4 }}>{s}</div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
