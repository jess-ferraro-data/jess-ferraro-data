import Link from 'next/link';

export const metadata = {
  title: 'What data quality is, and isn’t',
  description: 'Clean data isn’t perfect data. What I check, what I fix and what I leave alone, with real examples from AusStage, Broadway and WGEA data.',
};

function Example({ label, before, after, note }) {
  return (
    <div className="card" style={{ padding: 24, margin: '28px 0' }}>
      <div className="label">{label}</div>
      <div className="grid-2" style={{ gap: 20, marginTop: 12 }}>
        <div><div className="mono faint">As it arrived</div><ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 15, lineHeight: 1.6, color: 'var(--ink-3)' }}>{before.map((b) => <li key={b}>{b}</li>)}</ul></div>
        <div><div className="mono faint">What I did</div><p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.6, color: 'var(--ink-3)' }}>{after}</p></div>
      </div>
      {note && <p className="faint" style={{ fontSize: 14, margin: '14px 0 0' }}>{note}</p>}
    </div>
  );
}

export default function DataQuality() {
  return (
    <article>
      <header className="story-head">
        <Link href="/stories/" className="muted" style={{ fontSize: 14, textDecoration: 'none' }}>← All stories</Link>
        <div className="label" style={{ marginTop: 28 }}>Article · Process · 7 minute read</div>
        <h1 className="story-title" style={{ marginTop: 12 }}>What data quality is, and isn’t</h1>
        <p className="dek" style={{ marginTop: 20 }}>Clean data isn’t perfect data. It’s data you understand well enough to trust for the question in front of you, and to say plainly where that trust runs out.</p>
      </header>

      <div className="section prose">
        <p>Most of the work behind any chart on this site happened before the chart existed. That part rarely gets shown, so here it is: what I check, what I fix, and what I deliberately leave alone, using real examples from the three stories.</p>

        <h2>It isn’t deleting everything that looks odd</h2>
        <p>The Broadway data has 5,382 weeks where a show sold more than 100% of its seats. The first instinct is to treat that as an error and cap it or drop it. It isn’t an error. Standing room, extra performances and house seats released late all push sales past the official seat count.</p>
        <p>Dropping those weeks would have quietly removed the most successful weeks of the most successful shows, which is exactly the signal the story is about. <strong>An outlier is a question, not a verdict.</strong></p>

        <h2>It is knowing what one row means</h2>
        <p>Before anything else I work out what a single row represents. In AusStage, a row is an event: one season of one production at one venue. In the Broadway file it’s one show in one week. In WGEA’s file it’s a slice of one employer’s workforce, split by occupation, contract and gender.</p>
        <p>Get that wrong and every total is wrong. WGEA’s file has 9,715 entities, but only 8,239 are the actual reporting employers; the rest appear inside corporate groups. Counting them all would double-count people.</p>

        <Example
          label="AusStage · the same name, different places"
          before={['Theatre Royal (1976- ), Sydney, NSW', 'Theatre Royal (1868-1962), Adelaide, SA', 'Theatre Royal, Hobart, TAS', 'Theatre Royal, Brighton, England', '…12 more Theatre Royals']}
          after="Matched venues on name, suburb and state together, never on name alone. Dates in brackets mark different buildings that shared a name, so I kept them separate."
          note="1,019 venue spellings in the musicals data. Sixteen of them are some version of “Theatre Royal”."
        />

        <h2>It is checking labels against reality</h2>
        <p>AusStage lets contributors tag each event with a genre. Searching for “Musical” returned lunchtime recitals, chamber concerts, ice shows and children’s live shows alongside <em>Les Misérables</em>. Nobody made a mistake, exactly; the tags were applied generously over decades by many hands.</p>
        <p>I wrote explicit rules for what counts as a musical for this story, applied them, and kept the list of what each rule removed so I could read it back and check the rules weren’t throwing out real shows.</p>

        <Example
          label="AusStage · tagged as musicals"
          before={['Midday Music 3', 'Seymour Group Concert', 'Rose Marie on Ice', 'Sesame Street Live', 'Les Miserables  ✓']}
          after="Removed 193 events that were concerts, recitals, revues or kids’ live shows, and 13 that were cancelled before opening. Kept every borderline case where a story was told through songs."
        />

        <h2>It isn’t pretending a gap is a zero</h2>
        <p>Darwin shows up in the touring data only a handful of times. That could mean big musicals rarely go to Darwin, or it could mean Darwin seasons are less likely to be recorded. Probably both. What I can’t do is treat a missing record as proof that nothing happened.</p>
        <p>The same goes for dates. 78 AusStage events had a year but no month. Rather than drop them, I placed them in the middle of the year and noted it, because a six-month error barely matters when you’re measuring waits of a year or more.</p>

        <h2>It is reading the definitions</h2>
        <p>In the WGEA data, a few of Australia’s biggest employers report almost no executives. One large professional services firm reports a single person in its top tier. That isn’t a data entry error; the executives are employed by a different legal entity in the same group.</p>
        <p>The fix isn’t to invent numbers. It’s to read the definitions, flag the cases where the data can’t answer the question, and say so on the page where people will see it.</p>

        <h2>So what is data quality?</h2>
        <p>For me it comes down to four habits:</p>
        <ul>
          <li><strong>Know the grain.</strong> Be able to say what one row means before summing anything.</li>
          <li><strong>Treat oddities as questions.</strong> Find out why before deciding whether to fix, flag or keep.</li>
          <li><strong>Write the rules down.</strong> Every filter and match is a decision someone else should be able to read and disagree with.</li>
          <li><strong>Show your working.</strong> That’s why every story here ends with a short “Behind the data” section.</li>
        </ul>
        <p>None of this makes data perfect. It makes it honest, which is what lets people trust the chart at the end.</p>
        <p style={{ marginTop: 40 }}>
          <Link href="/stories/who-gets-the-tour/">Who gets the tour? →</Link><br />
          <Link href="/stories/what-keeps-a-show-running/">What keeps a show running? →</Link><br />
          <Link href="/stories/mind-the-gap/">Mind the gap →</Link>
        </p>
      </div>
    </article>
  );
}
