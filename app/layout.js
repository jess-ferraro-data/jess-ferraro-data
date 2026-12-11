import { Newsreader, Inter, IBM_Plex_Mono } from 'next/font/google';
import Script from 'next/script';
import SiteNav from '@/components/SiteNav';
import SiteFooter from '@/components/SiteFooter';
import './globals.css';

const serif = Newsreader({ subsets: ['latin'], weight: ['400', '500'], style: ['normal', 'italic'], variable: '--font-serif' });
const sans = Inter({ subsets: ['latin'], variable: '--font-sans' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' });

export const metadata = {
  metadataBase: new URL('https://www.jessferraro.com'),
  title: { default: 'Jess Ferraro · Stories hiding in the spreadsheet', template: '%s · Jess Ferraro' },
  description: 'Interactive data stories from Australian and Broadway data: touring musicals, what keeps a show running, and who is in charge at Australia’s biggest employers.',
  openGraph: { type: 'website', locale: 'en_AU', url: 'https://www.jessferraro.com', siteName: 'Jess Ferraro', images: ['/images/og-image.jpg'] },
};

const GA_ID = 'G-8X1F4FM1HW';

export default function RootLayout({ children }) {
  return (
    <html lang="en-AU" className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <div className="wrap">
          <SiteNav />
          <main id="main">{children}</main>
          <SiteFooter />
        </div>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
        <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}</Script>
      </body>
    </html>
  );
}
