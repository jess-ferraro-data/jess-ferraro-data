import Link from 'next/link';
import TourMap from './TourMap';
import WaitSteps from './WaitSteps';
import BehindTheData from '@/components/BehindTheData';

export const metadata = {
  title: 'Who gets the tour?',
  description: 'How musicals travel around Australia: 75 years of AusStage performance records, mapped city by city.',
};

export default function TourStory() {
  return (
    <article>
      <header className="story-head">
        <Link href="/stories/" className="muted" style={{ fontSize: 14, textDecoration: 'none' }}>← All stories</Link>
        <div className="label" style={{ marginTop: 28 }}>Musical theatre · 8 minute read</div>
        <h1 className="story-title" style={{ marginTop: 12 }}>Who gets the tour?</h1>
        <p className="dek" style={{ marginTop: 20 }}>Big musicals open in Sydney or Melbourne. Then the rest of the country waits, sometimes for a year, often forever. Seventy-five years of performance records show who gets the show.</p>
        <div className="meta-row"><span>Data: AusStage</span><span>Tools: Python, JavaScript, D3</span><span>Updated December 2026</span></div>
      </header>

      <section className="section">
        <TourMap />
      </section>

      <section className="section prose">
        <p>Press play and watch where the lines go. They mostly shuttle between Sydney and Melbourne, with Brisbane and Adelaide catching a fair share. Perth gets a line now and then. Hobart and Darwin barely register.</p>
        <p>That pattern holds across the decades. Since 1950, AusStage records <strong>387 professional musical productions that played at least two capital cities</strong>. Most of them only ever played on the east coast.</p>
      </section>

      <section className="section">
        <WaitSteps />
      </section>

      <section className="section prose">
        <h2>Why the map looks like this</h2>
        <p>Touring is expensive. A big musical moves sets, costumes and a full company, and it needs a theatre with enough seats to cover those costs for a run of months, not weeks. Sydney and Melbourne have several of those theatres and the population to fill them. Brisbane and Adelaide each have one or two.</p>
        <p>Perth’s problem is distance as much as size. Moving a production across the Nullarbor is a big extra cost, so producers need a long enough Perth season to make the trip pay. When Perth does get a show, it typically waits ten months after the first Australian opening.</p>
        <p>Hobart and Darwin rarely see the big productions at all. Only one in twenty touring productions reached Hobart, and one in thirty reached Darwin. Their audiences mostly travel to the show instead.</p>
        <h2>What the numbers can and can’t tell us</h2>
        <p>AusStage is a remarkable, volunteer-supported record, but it isn’t complete. A missing season in the data isn’t proof the show didn’t play there, and recent years tend to be better recorded than the 1950s. I’ve treated each gap of more than 30 months between capital-city seasons as a new production, which splits revivals from the original tour but will occasionally split one long tour in two.</p>
        <p>Regional touring is a story of its own. Many shows visit Newcastle, Geelong or Townsville, and smaller companies tour country halls that never make the capitals. I’ve left those out of this map so the comparison between capitals stays fair.</p>
      </section>

      <BehindTheData
        intro="Performance records are messy. Venues change names, seasons get split and the same show is spelled five ways. Here’s what I did before drawing a single chart."
        steps={[
          { title: 'Collect', body: 'Searched AusStage for every professional event tagged “Musical”, year by year from 1950 to 2026, through its public search, slowly and within its terms.', rows: '3,426 event records' },
          { title: 'Filter', body: 'Removed concerts, recitals, revues and kids’ live shows that were tagged as musicals, cancelled seasons, and performances outside Australia.', rows: '13 cancelled · 193 not musicals · 296 overseas' },
          { title: 'Match', body: 'Merged titles spelled different ways (“Les Miserables” and “Les Misérables”, “Chicago - The Musical” and “Chicago”) and mapped 537 suburb and state pairs onto eight capital-city areas.', rows: '1,079 titles became 883 shows' },
          { title: 'Shape', body: 'Grouped seasons into productions, then kept the 387 that played two or more capitals. 78 events had only a year, not a month; I placed those mid-year.', rows: '1,204 productions · 387 touring' },
        ]}
        sources={<>Source: <a href="https://www.ausstage.edu.au/">AusStage</a> event records, collected December 2026. © AusStage and contributors, licensed <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>; the derived data on this page is shared under the same licence. Map outlines: Natural Earth (public domain). “Australian-made” uses AusStage’s origin-of-text field.</>}
      />
    </article>
  );
}
