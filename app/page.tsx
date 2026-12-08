import { Categories, Deals, Hero } from '@/components/restaurant/home-sections'
import { AboutPreview, Catering, ContactDetails } from '@/components/restaurant/information'
import { TopPicks } from '@/components/restaurant/top-picks'
import { pageMetadata } from '@/lib/site-metadata'

export const metadata = {
  ...pageMetadata('Real Indian Taste | Indian Takeaway, Hamilton', 'Explore Punjabi favourites, Indian sweets and takeaway at Real Indian Taste in Nawton, Hamilton. Call 07 847 1234 to order.', '/'),
  title: { absolute: 'Real Indian Taste | Indian Takeaway, Hamilton' },
}

export default function HomePage() {
  return <>
    <Hero />
    <TopPicks />
    <Deals />
    <Categories />
    <div className="catering-band"><Catering /></div>
    <AboutPreview />
    <div className="contact-band"><ContactDetails /></div>
  </>
}
