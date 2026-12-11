import Link from 'next/link';
import { IndustryChart, EmployerLookup } from './Leadership';
import BehindTheData from '@/components/BehindTheData';

export const metadata = {
  title: 'Mind the gap',
  description: 'Who runs Australia’s large employers? Women’s share of staff, managers and top leadership, by industry and employer, from WGEA’s 2025 public data.',
};

export default function GapStory() {
  return (
    <article>
      <header className="story-head">
        <Link href="/stories/" className="muted" style={{ fontSize: 14, textDecoration: 'none' }}>← All stories</Link>
        <div className="label" style={{ marginTop: 28 }}>Workforce · 5 minute read</div>
        <h1 className="story-title" style={{ marginTop: 12 }}>Mind the gap</h1>
        <p className="dek" style={{ marginTop: 20 }}>Women make up more than half of the staff at Australia’s large private employers. Climb the ladder and that share shrinks at every rung.</p>
        <div className="meta-row"><span>Data: Workplace Gender Equality Agency, 2024–25</span><span>Tools: Python, D3</span><span>Updated December 2026</span></div>
      </header>

      <section className="section">
        <div className="stat-row">
          <div className="stat"><div className="v">53%</div><div className="k">of non-manager staff are women</div></div>
          <div className="stat"><div className="v">44%</div><div className="k">of managers are women</div></div>
          <div className="stat"><div className="v">37%</div><div className="k">of top leadership are women</div></div>
          <div className="stat"><div className="v">8,239</div><div className="k">employers with 100+ staff reported</div></div>
        </div>
      </section>

      <section className="section prose">
        <p>Every year, private-sector employers with 100 or more staff tell the Workplace Gender Equality Agency how many women and men they employ at each level. The 2024–25 returns cover <strong>8,239 employers</strong> and 5.3 million workers.</p>
        <p>Across all of them, the pattern is a funnel. Women are 53% of staff without a management role, 44% of managers and 37% of the top tier: CEOs, heads of business, key management personnel and other executives.</p>
      </section>

      <section className="section"><IndustryChart /></section>

      <section className="section prose">
        <h2>Even where women are the workforce</h2>
        <p>The drop is steepest where women dominate. In health care and social assistance, 78% of staff are women but 60% of the top tier. In education it’s 67% against 52%. Retail goes from 57% of staff to 36% of leaders.</p>
        <p>In the industries where women are a minority, such as mining and construction, the share barely moves between levels. It’s low all the way up.</p>
        <p>The biggest employers follow the same shape. Of the 123 employers with more than 5,000 staff that reported a top tier, <strong>101 have a smaller share of women at the top than on the floor</strong>. Among the 81 where most staff are women, 43 are still led mostly by men.</p>
      </section>

      <section className="section"><EmployerLookup /></section>

      <section className="section prose">
        <h2>What this doesn’t show</h2>
        <p>This is headcount, not pay. WGEA does publish each employer’s gender pay gap, but only through its own dashboard; the open data file has the workforce numbers, so that’s what this story uses. Headcounts also hide part-time work, which women do far more of, and say nothing about why the funnel narrows. They show where to look, not the answer.</p>
      </section>

      <BehindTheData
        intro="WGEA’s public file is large and well documented, but it describes reporting entities, not the companies you know. Here’s how I got from 211,000 rows to these charts."
        steps={[
          { title: 'Download', body: 'Took the 2025 public data file from data.gov.au: one row per employer, occupation, contract type, employment status and gender.', rows: '211,660 rows · 9,715 entities' },
          { title: 'Filter', body: 'Kept the employers flagged as relevant employers and set aside the extra entities that only appear as part of a corporate group, so no one is counted twice.', rows: '8,239 employers kept' },
          { title: 'Group', body: 'Rolled 15 occupation categories into three levels: top leadership (CEOs, heads of business, key management, other executives), other managers, and everyone else.', rows: '15 categories → 3 levels' },
          { title: 'Sense-check', body: 'Some legal entities hold the staff while a parent holds the executives, so a few big employers show almost no leaders. I flag those rather than guess.', rows: '7 of 130 biggest employers show no top tier' },
        ]}
        sources={<>Source: <a href="https://data.gov.au/data/dataset/wgea-dataset">WGEA Data, 2025 public data file</a> (2024–25 reporting year), data.gov.au, licensed <a href="https://creativecommons.org/licenses/by/3.0/au/">CC BY 3.0 AU</a>. © Commonwealth of Australia (Workplace Gender Equality Agency).</>}
      />
    </article>
  );
}
