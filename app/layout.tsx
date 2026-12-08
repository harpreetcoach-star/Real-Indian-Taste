import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import { Navigation } from '@/components/restaurant/navigation'
import { indexable, restaurant } from '@/lib/restaurant'
import '@fontsource-variable/fraunces/wght.css'
import '@fontsource-variable/fraunces/wght-italic.css'
import '@fontsource-variable/dm-sans/wght.css'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(restaurant.url),
  title: { default: 'Real Indian Taste | Indian Takeaway, Hamilton', template: '%s | Real Indian Taste' },
  icons: { icon: '/restaurant-mark.svg' },
  robots: { index: indexable, follow: indexable },
}

const structuredData = {
  '@context': 'https://schema.org', '@type': 'Restaurant', '@id': restaurant.url + '/#restaurant', name: restaurant.name,
  url: restaurant.url, servesCuisine: 'Indian', telephone: restaurant.internationalPhone,
  email: restaurant.email, hasMenu: restaurant.url + '/menu',
  address: { '@type': 'PostalAddress', streetAddress: restaurant.street, addressLocality: 'Hamilton', addressCountry: 'NZ' },
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: restaurant.opens,
    closes: restaurant.closes,
  },
}

export const viewport: Viewport = { themeColor: '#f8f4eb', colorScheme: 'light', viewportFit: 'cover' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en-NZ"><body>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
    <a className="skip" href="#main">Skip to content</a>
    <Navigation />
    <main id="main" tabIndex={-1}>{children}</main>
    <footer className="footer"><div className="wrap footer-inner">
      <div><Link href="/" className="brand"><span className="brand-mark" aria-hidden="true" /><span>Real Indian Taste<small>SWEETS & TAKEAWAY</small></span></Link><p>Indian street food, curries and sweets in Nawton, Hamilton.</p></div>
      <div><address>{restaurant.address}</address><p>Open daily · {restaurant.hours}</p><a href={restaurant.tel}>{restaurant.phone}</a><br /><a href={'mailto:' + restaurant.email}>{restaurant.email}</a></div>
      <nav aria-label="Footer navigation">
        <Link href="/menu">Menu</Link><Link href="/takeaway">Indian takeaway</Link>
        <Link href="/indian-sweets">Indian sweets</Link><Link href="/catering">Indian catering</Link>
        <Link href="/about">About</Link><Link href="/contact">Contact</Link>
      </nav>
      <div className="footer-legal"><small>© {new Date().getFullYear()} Real Indian Taste</small><small>Food photography is illustrative.</small><small>Engineered by <a className="footer-credit" href="https://universalstack.co.nz/">Universal Stack</a></small></div>
    </div></footer>
  </body></html>
}

