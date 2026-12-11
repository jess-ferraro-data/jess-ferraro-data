import Link from 'next/link';
import BroadwayLine from '@/components/BroadwayLine';
import ShowExplorer from './ShowExplorer';
import CapacityBars from './CapacityBars';
import BehindTheData from '@/components/BehindTheData';

export const metadata = {
  title: 'What keeps a show running?',
  description: '35 years of Broadway weekly grosses: what separates the shows that run for years from the ones that close in weeks.',
};

export default function BroadwayStory() {
  return (
    <article>
      <header className="story-head">
        <Link href="/stories/" className="muted" style={{ fontSize: 14, textDecoration: 'none' }}>← All stories</Link>
        <div className="label" style={{ marginTop: 28 }}>Musical theatre · 6 minute read</div>
        <h1 className="story-title" style={{ marginTop: 12 }}>What keeps a show running?</h1>
        <p className="dek" style={{ marginTop: 20 }}>Most Broadway shows close within six months. A handful run for decades. Thirty-five years of weekly box office figures show what the long-runners had from the start.</p>
        <div className="meta-row"><span>Data: Broadway weekly grosses, 1985–2020</span><span>Tools: Python, D3</span><span>Updated December 2026</span></div>
      </header>

      <section className="section">
        <div className="chart-card">
          <div className="chart-head"><div className="chart-title">Broadway’s weekly takings, 1985 to March 2020</div></div>
          <BroadwayLine height={320} />
          <div className="chart-note">All shows combined, 13-week rolling average, adjusted to March 2020 US dollars. Hover to read any week.</div>
        </div>
      </section>

      <section className="section prose">
        <p>After inflation, Broadway took in <strong>nearly four times as much in 2019 as in 1986</strong>: about US$1.78 billion against $462 million. Attendance more than doubled, from 6.7 million seats a year to 14.6 million. The line stops in March 2020, when every theatre closed for 18 months.</p>
        <p>But a rising tide didn’t lift every show. Of 1,055 shows that opened and closed between 1986 and 2020, <strong>the typical one ran just 16 weeks</strong>, and seven in ten were gone within six months.</p>
      </section>

      <section className="section">
        <CapacityBars />
      </section>

      <section className="section prose">
        <h2>Full houses early on</h2>
        <p>The clearest early signal is how full the theatre is in the first eight weeks. Shows that sold more than 90% of their seats in that window were <strong>more than ten times as likely to run a year</strong> as shows that sold under 60%: 35% against 3%.</p>
        <p>That isn’t quite cause and effect. Early houses reflect everything that came before opening night: a star, a hit cast album, a famous source, strong previews. And plenty of full houses come from shows with a planned limited season. But if you had to bet on a show’s future after two months, the seat count is where to look.</p>
      </section>

      <section className="section">
        <ShowExplorer />
      </section>

      <section className="section prose">
        <h2>What the numbers can’t tell us</h2>
        <p>Grosses are what came through the box office, not profit. A show can sell out and still lose money if it cost a fortune to mount, and a modest play in a small house can quietly pay back its investors. These figures also stop in March 2020, so the post-pandemic recovery isn’t shown here yet.</p>
      </section>

      <BehindTheData
        intro="Weekly grosses look tidy, but they come with gaps, oddities and 35 years of inflation. Here’s what I did with them."
        steps={[
          { title: 'Collect', body: 'Started from the weekly Broadway grosses compiled for the TidyTuesday project from Playbill’s published figures: one row per show per week.', rows: '47,524 show-weeks · 1,122 shows' },
          { title: 'Check', body: 'Potential gross and top ticket price are missing for most of the 1980s and 90s, so I didn’t use them. Weeks with zero seats sold or a $0 average price are dark weeks, not data errors.', rows: '12,613 rows missing potential gross' },
          { title: 'Keep', body: 'Capacity above 100% looks wrong but isn’t: standing room and extra performances push sales past the seat count. I kept those weeks as they were.', rows: '4,572 weeks above 100%' },
          { title: 'Adjust', body: 'Converted every week’s gross to March 2020 dollars using the US consumer price index, so 1986 and 2019 can sit on one chart.', rows: 'CPI base: March 2020' },
        ]}
        sources={<>Source: Broadway weekly grosses from Playbill, as compiled by the <a href="https://github.com/rfordatascience/tidytuesday/tree/main/data/2020/2020-04-28">TidyTuesday project</a> (28 April 2020), with US CPI from the same release. Shows that opened before June 1985 are excluded from run-length figures because their start dates fall outside the data.</>}
      />
    </article>
  );
}
