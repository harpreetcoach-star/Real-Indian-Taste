import Link from 'next/link'
import { ArrowRight, MapPin, Phone } from 'lucide-react'
import { categoryFragment } from '@/lib/menu-categories'
import { directions, restaurant } from '@/lib/restaurant'
import { pageMetadata } from '@/lib/site-metadata'

export const metadata = pageMetadata(
  'Indian Takeaway in Nawton, Hamilton',
  'Pick up Indian curries, Punjabi street food and combo meals from Real Indian Taste in Nawton, Hamilton. Browse the menu and call to order.',
  '/takeaway',
)

export default function TakeawayPage() {
  return <article className="wrap section landing">
    <h1>Indian takeaway in Hamilton</h1>
    <p className="landing-intro">Pick up curries, Punjabi street food and tandoori breads from Real Indian Taste on Avalon Drive in Nawton.</p>
    <div className="actions">
      <a className="btn green" href={restaurant.tel}><Phone size={16} aria-hidden="true" /> Call {restaurant.phone}</a>
      <Link className="btn outline" href="/menu">View the full menu <ArrowRight size={16} /></Link>
    </div>
    <div className="landing-details">
      <section aria-labelledby="takeaway-choices">
        <h2 id="takeaway-choices">What to order</h2>
        <ul className="landing-links">
          <li><Link href={'/menu' + categoryFragment('street-food')}>Punjabi street food</Link><span>Start with vegetable samosas, paneer tikka or pani puri.</span></li>
          <li><Link href={'/menu' + categoryFragment('vegetarian')}>Vegetarian curries</Link><span>Browse classics such as channa masala, dhal makhani and palak paneer.</span></li>
          <li><Link href={'/menu' + categoryFragment('combos')}>Thalis and curry combos</Link><span>See what comes with each meal and check the combo restrictions.</span></li>
        </ul>
      </section>
      <section className="landing-visit" aria-labelledby="takeaway-pickup">
        <h2 id="takeaway-pickup">Pickup in Nawton</h2>
        <p>Choose your dishes and call the restaurant to place your order and confirm your pickup time.</p>
        <address>{restaurant.address}</address>
        <p>Open daily · {restaurant.hours}</p>
        <a className="textlink" href={directions}><MapPin size={16} aria-hidden="true" /> Get directions</a>
      </section>
    </div>
  </article>
}
