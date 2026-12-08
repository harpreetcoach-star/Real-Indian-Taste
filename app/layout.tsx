import type { Metadata, Viewport } from 'next'
import { Provider } from '@/components/store'
import { Header, Footer } from '@/components/shell'
import { Overlays } from '@/components/ordering'
import { restaurant } from '@/lib/restaurant'
import '@fontsource-variable/fraunces/wght.css'
import '@fontsource-variable/fraunces/wght-italic.css'
import '@fontsource-variable/dm-sans/wght.css'
import './globals.css'

const description = 'Explore the Real Indian Taste menu in Nawton, Hamilton, and try the interactive pickup ordering demo.'
export const metadata: Metadata = {
  metadataBase: new URL(process.env.DEMO_SITE_URL ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')),
  title: { default: 'Real Indian Taste | Indian Kitchen, Hamilton', template: '%s | Real Indian Taste' },
  description, icons: { icon: '/restaurant-mark.svg' },
  robots: { index: false, follow: false },
  openGraph: {
    title: 'Real Indian Taste | Hamilton', description, type: 'website', locale: 'en_NZ',
    images: [{ url: '/hero.webp', alt: 'Illustrative Indian food photography' }],
  },
}
const structuredData = {
  '@context': 'https://schema.org', '@type': 'Restaurant', name: restaurant.name,
  url: restaurant.url, servesCuisine: 'Indian', telephone: restaurant.phone,
  address: { '@type': 'PostalAddress', streetAddress: restaurant.street, addressLocality: 'Hamilton', postalCode: restaurant.postcode, addressCountry: 'NZ' },
}
export const viewport: Viewport = { themeColor: '#f5eee1', colorScheme: 'light' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en-NZ"><body>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
    <a className="skip" href="#main">Skip to content</a>
    <Provider><Header /><main id="main" tabIndex={-1}>{children}</main><Footer /><Overlays /></Provider>
  </body></html>
}

