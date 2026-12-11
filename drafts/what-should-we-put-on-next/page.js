import Link from 'next/link';
import TopShows from './TopShows';
import Arrivals from './Arrivals';
import PickList from './PickList';
import BehindTheData from '@/components/BehindTheData';

export const metadata = {
  title: 'What should we put on next?',
  description: 'Ten years of Australian community theatre seasons: which musicals draw a crowd, and which ones your region hasn’t seen lately.',
};

export default function CommunityStory() {
  return (
    <article>
      <header className="story-head">
        <Link href="/stories/" className="muted" style={{ fontSize: 14, textDecoration: 'none' }}>← All stories</Link>
        <div className="label" style={{ marginTop: 28 }}>Community theatre · 5 minute read</div>
        <h1 className="story-title" style={{ marginTop: 12 }}>What should we put on next?</h1>
        <p className="dek" style={{ marginTop: 20 }}>Every year, hundreds of community theatre companies choose a season. They need a show that will fill the seats, but not one the local audience saw two years ago. Ten years of season listings show what everyone else is staging, and what your region hasn’t seen lately.</p>
        <div className="meta-row"><span>Data: Stage Whispers season listings, 2017–2026</span><span>Tools: JavaScript, Python</span><span>Updated December 2026</span></div>
      </header>

      <section className="section prose">
        <p>Across 2017 to 2026, community and amateur companies around Australia listed <strong>1,689 productions of 195 different musicals</strong>. That’s a wide repertoire, but the same titles keep coming back. The ten most popular shows account for one in every five productions.</p>
      </section>

      <section className="section">
        <TopShows />
      </section>

      <section className="section prose">
        <p>The list is full of shows audiences already know: jukebox musicals, film adaptations and big Broadway titles. That makes sense. A community company has no stars and a small marketing budget, so a familiar title does a lot of the selling.</p>
        <h2>Timing is out of your hands</h2>
        <p>A company can only stage a show once the amateur rights are released, and rights holders often hold them back while a professional production is touring. That’s why new titles arrive in waves.</p>
      </section>

      <section className="section">
        <Arrivals />
      </section>

      <section className="section prose">
        <p><em>Come From Away</em> first appears in 2024 and had 15 productions listed in 2025. <em>&amp; Juliet</em> went straight to 15 in its first year, 2026. <em>Mamma Mia!</em> jumped from 2 listings in 2019 to 24 in 2020 (many of them postponed by COVID and listed again in 2021), then vanished from the listings in 2023 and 2024 before returning.</p>
        <p>So the best signal that a show is available and selling is simple: <strong>other companies are staging it right now</strong>.</p>
        <h2>Find a show for your region</h2>
        <p>Pick your region and how long it’s been since a show was done there. The list ranks musicals by how often companies elsewhere staged them in the last five years. The higher a show sits, the more proof there is that it draws a crowd. Every show on the list hasn’t been listed in your region for at least that long.</p>
      </section>

      <section className="section">
        <PickList />
      </section>

      <section className="section prose">
        <p>On the Central Coast, for example, <em>Come From Away</em>, <em>The Sound of Music</em>, <em>Legally Blonde</em> and <em>&amp; Juliet</em> are all popular elsewhere and haven’t appeared in the region’s listings since 2017. In Sydney, where far more companies are working, almost every popular title has been done recently. The gaps there are smaller cult hits like <em>Next to Normal</em> and <em>Alice by Heart</em>.</p>
        <h2>What the numbers can’t tell us</h2>
        <p>Popularity is only one part of the decision. These listings say nothing about cast size, royalty costs, whether your venue can fit the set, or whether you have a leading actor who can carry <em>Sweeney Todd</em>. They also miss companies that don’t send their seasons to Stage Whispers, so a show marked “not listed here” may still have been done nearby. Treat this as a shortlist to start a conversation, not a final answer.</p>
      </section>

      <BehindTheData
        intro="This story is built from ten years of published season round-ups. They’re written for readers, not computers, so most of the work was turning prose into rows."
        steps={[
          { title: 'Collect', body: 'Read Stage Whispers’ “Community Theatre Seasons” page for each year from 2017 to 2026. Each lists companies by region, followed by the shows in their season.', rows: '10 pages · 6,295 listed shows' },
          { title: 'Shape', body: 'Show titles are written in italics, so I used the italic text to separate titles from dates and notes. The region comes from the heading above each company. New Zealand companies, which appear in some years, were left out.', rows: '5,571 Australian listings, junior editions aside' },
          { title: 'Match', body: 'Kept only musicals, matched against a list of about 230 musical titles with their common variations (“Disney’s The Little Mermaid”, “Mamma Mia”). Junior and youth editions were dropped, as were titles that could be a play or a pantomime, like Cinderella and Peter Pan.', rows: '1,689 musical productions · 195 titles' },
          { title: 'Check', body: 'A few companies were filed under the wrong region heading in some years, such as Wollongong companies under the North Coast in 2022. I moved them back by name. A show listed twice by the same company in the same year counts once.', rows: '13 regions' },
        ]}
        sources={<>Source: <a href="https://www.stagewhispers.com.au/community-theatre/community-theatre-seasons-2026">Stage Whispers, Community Theatre Seasons</a> (2017–2026). Broadway run lengths come from the data behind <Link href="/stories/what-keeps-a-show-running/">What keeps a show running?</Link></>}
      />
    </article>
  );
}
