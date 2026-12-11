'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/stories/', label: 'Stories' },
  { href: '/writing/data-quality/', label: 'Writing' },
  { href: '/about/', label: 'About' },
];

export default function SiteNav() {
  const path = usePathname() || '/';
  return (
    <nav className="nav" aria-label="Main">
      <Link href="/" className="brand">Jess Ferraro</Link>
      <ul>
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} aria-current={path.startsWith(l.href.replace(/\/$/, '').split('/').slice(0, 2).join('/')) ? 'page' : undefined}>{l.label}</Link>
          </li>
        ))}
        <li><a className="hello" href="https://linkedin.com/in/jessferraro">Say hello</a></li>
      </ul>
    </nav>
  );
}
