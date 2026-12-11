import Link from 'next/link';
import { stories } from '@/lib/stories';

export const metadata = { title: 'Stories', description: 'Interactive data stories and notes on working with messy data.' };

export default function Stories() {
  return (
    <div>
      <header className="story-head">
        <h1 className="display">Stories</h1>
        <p className="lede" style={{ marginTop: 16, maxWidth: 640 }}>Each one starts with a question and a public dataset, and ends with a note on what I did to the data before drawing anything.</p>
      </header>
      <div className="grid-3 section" style={{ marginTop: 48 }}>
        {stories.map((s) => (
          <Link key={s.slug} href={s.href} className="card card-link">
            <div className="label">{s.label}</div>
            <div className="title">{s.title}</div>
            <p>{s.blurb}</p>
            <div className="more">Explore →</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
