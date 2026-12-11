import Link from 'next/link';
import BroadwayLine from '@/components/BroadwayLine';
import ShowExplorer from './ShowExplorer';
import CapacityBars from './CapacityBars';
import BehindTheData from '@/components/BehindTheData';

export const metadata = {
  title: 'What keeps a show running?',
  description: 'Forty years of Broadway weekly grosses, through the 2020 shutdown and back: what separates the shows that run for years from the ones that close in weeks.',
};

export default function BroadwayStory() {
  return (
    <article>
      <header className="story-head">
        <Link href="/stories/" className="muted" style={{ fontSize: 14, textDecoration: 'none' }}>← All stories</Link>
        <div className="label" style={{ marginTop: 28 }}>Musical theatre · 7 minute read</div>
        <h1 className="story-title" style={{ marginTop: 12 }}>What keeps a show running?</h1>
        <p className="dek" style={{ marginTop: 20 }}>Most Broadway shows close within six months. A handful run for decades. Forty years of weekly box office figures, including the 18 months when every theatre was dark, show what the long-runners had from the start.</p>
        <div className="meta-row"><span>Data: Broadway weekly grosses, 1985–2026</span><span>Tools: Python, D3</span><span>Updated December 2026</span></div>
      </header>

      <section className="section">
        <div className="chart-card">
          <div className="chart-head"><div className="chart-title">Broadway’s weekly takings, 1985 to 2026</div></div>
          <BroadwayLine height={320} />
          <div className="chart-note">All shows combined, 13-week rolling average, adjusted to October 2026 US dollars. Hover to read any week.</div>
        </div>
      </section>

      <section className="section prose">
        <p>After inflation, Broadway took in <strong>nearly four times as much in 2019 as in 1986</strong>: about US$2.3 billion against $606 million in today’s dollars. Attendance more than doubled, from 6.7 million seats a year to 14.6 million.</p>
        <p>Then, on 12 March 2020, every theatre closed. Nothing reopened for 18 months, and the line drops to zero. Recovery was slow: in 2025, Broadway finally sold as many seats as it did in 2019, but its takings were still about 12% lower after inflation.</p>
        <p>Through all of it, most shows didn’t last. Of 1,434 productions that opened and closed between 1986 and 2026, <strong>the typical one ran just 15 weeks</strong>, and three in four were gone within six months. Since theatres reopened in late 2021, it’s been even tougher: more than eight in ten new productions have closed within six months.</p>
      </section>

      <section className="section">
        <CapacityBars />
      </section>

      <section className="section prose">
        <h2>Full houses early on</h2>
        <p>The clearest early signal is how full the theatre is in the first eight weeks. Productions that sold more than 90% of their seats in that window were <strong>more than ten times as likely to run a year</strong> as those that sold under 60%: 26% against 2%.</p>
        <p>That isn’t quite cause and effect. Early houses reflect everything that came before opening night: a star, a hit cast album, a famous source, strong previews. And plenty of full houses come from star-led plays with a planned limited season, which close on schedule however well they sell. But if you had to bet on a show’s future after two months, the seat count is where to look.</p>
      </section>

      <section className="section">
        <ShowExplorer />
      </section>

      <section className="section prose">
        <p>Revivals are counted as separate productions. <em>Les Misérables</em>, for example, appears three times: the original 1987 production and the revivals that opened in 2006 and 2014. Search for a title to see each run.</p>
        <h2>What the numbers can’t tell us</h2>
        <p>Grosses are what came through the box office, not profit. A show can sell out and still lose money if it cost a fortune to mount, and a modest play in a small house can quietly pay back its investors. A run’s length also depends on things these figures don’t show, like a star’s contract ending or the theatre being booked for the next show.</p>
      </section>

      <BehindTheData
        intro="Weekly grosses look tidy, but they come from two sources, cover a shutdown, and span 40 years of inflation. Here’s what I did with them."
        steps={[
          { title: 'Collect', body: 'Started from the weekly grosses compiled for the TidyTuesday project, which run to March 2020. For everything since, I collected Playbill’s weekly grosses pages one week at a time, slowly, and kept only the figures needed for these charts.', rows: '47,524 + 8,228 show-weeks' },
          { title: 'Join', body: 'Linked shows that were running when the first source ends to the same shows in Playbill’s pages, allowing for small differences in how titles are written. Split each title into separate runs when it went dark for more than six months, not counting the shutdown.', rows: '1,506 runs of 1,283 titles' },
          { title: 'Keep', body: 'Capacity above 100% looks wrong but isn’t: standing room and extra performances push sales past the seat count. I kept those weeks as they were. The 18 shutdown months are shown as zero, because that’s what Broadway took.', rows: '5,382 weeks above 100%' },
          { title: 'Adjust', body: 'Converted every month’s gross to October 2026 dollars using the US consumer price index, so 1986 and 2026 can sit on one chart.', rows: 'CPI base: October 2026' },
        ]}
        sources={<>Source: weekly Broadway grosses published by Playbill (figures from The Broadway League), via the <a href="https://github.com/rfordatascience/tidytuesday/tree/main/data/2020/2020-04-28">TidyTuesday project</a> to March 2020 and <a href="https://playbill.com/grosses">Playbill</a> from March 2020 to December 2026. US consumer price index (CPI-U, all items) from the US Bureau of Labor Statistics. Shows that opened before June 1985 are left out of run-length figures because their start dates fall outside the data.</>}
      />
    </article>
  );
}
