import Link from 'next/link'
import { aboutCopy } from '@/components/restaurant/information'
import { pageMetadata } from '@/lib/site-metadata'
export const metadata = pageMetadata('About Our Restaurant', 'Discover Punjabi favourites, tandoori breads and Indian sweets at Real Indian Taste in Nawton, Hamilton.', '/about')
export default function AboutPage() {
  return <section className="wrap section"><div className="narrow"><h1>About Real Indian Taste</h1><p>{aboutCopy}</p><Link className="btn green" href="/menu">View Our Menu</Link></div></section>
}

