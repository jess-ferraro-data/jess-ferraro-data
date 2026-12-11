export const metadata = { title: 'About', description: 'Jess Ferraro is an Asset Data and Reporting Analyst at TAFE NSW who builds Power BI dashboards and tells stories with public data.' };

export default function About() {
  return (
    <div className="grid-2" style={{ paddingTop: 48, alignItems: 'start' }}>
      <div className="prose">
        <h1 className="display">About</h1>
        <p style={{ marginTop: 24 }}>I’m Jess, an Asset Data and Reporting Analyst at TAFE NSW. I spend my days making sure asset data can be trusted, then building Power BI dashboards that help people use it.</p>
        <p>I came to data the long way round. Over 16 years at Apple I went from the retail floor to technical support, training and scheduling, and eventually to assisting the head of Apple Retail in Australia, preparing data stories for directors. That’s where I learned that numbers only matter once someone understands them.</p>
        <p>I like knowing <em>why</em> a number is what it is, which is why I enjoy the cleaning and checking that most people skip. The stories on this site are where I get to follow that curiosity with public data.</p>
        <p>Outside work I sing and play cello, and I’m usually involved in at least one production, which explains the musicals.</p>
        <p>I studied a BA in Media and Communications (with a minor in Music) and an MSc in Digital Media, and live on the Central Coast of NSW.</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1, background: 'var(--line)', border: '1px solid var(--line)', borderRadius: 16, overflow: 'hidden', marginTop: 8 }}>
        {[
          ['Power BI', 'Dashboards, DAX, custom visuals'],
          ['Data quality', 'Profiling, cleaning, asset registers'],
          ['SQL', 'Querying and modelling'],
          ['Python and R', 'Scraping, analysis, charts'],
          ['Storytelling', 'Turning findings into decisions'],
          ['Web', 'JavaScript and D3 for stories like these'],
        ].map(([h, s]) => (
          <div key={h} style={{ background: 'var(--bg)', padding: 22 }}>
            <div className="serif" style={{ fontSize: 22 }}>{h}</div>
            <div className="muted" style={{ fontSize: 14, marginTop: 4 }}>{s}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
