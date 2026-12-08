import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Phone } from 'lucide-react'
import { categoryFragment, menuCategories } from '@/lib/menu-categories'
import { menuSections, money } from '@/lib/menu-data'
import { directions, restaurant } from '@/lib/restaurant'
import { pageMetadata } from '@/lib/site-metadata'

export const metadata = pageMetadata(
  'Indian Sweets and Desserts in Hamilton',
  'Find ras malai and hot gulab jamun at Real Indian Taste in Nawton, Hamilton. See dessert prices and call to confirm availability.',
  '/indian-sweets',
)

const desserts = menuSections.find(section => section.id === 'sweets')?.items.filter(item => item.available) ?? []
const dessertImage = menuCategories.find(category => category.id === 'sweets')?.image

export default function IndianSweetsPage() {
  return <article className="wrap section landing">
    <h1>Indian sweets in Hamilton</h1>
    <p className="landing-intro">Finish your meal with ras malai or hot gulab jamun at Real Indian Taste in Nawton.</p>
    <div className="landing-details">
      <section aria-labelledby="desserts-heading">
        <h2 id="desserts-heading">On the dessert menu</h2>
        <ul className="landing-links">
          {desserts.map(item => <li className="landing-price" key={item.id}>
            <Link href={'/menu#' + item.id}>{item.name}</Link><strong>{money(item.cents)}</strong>
          </li>)}
        </ul>
        <p>Call ahead to confirm availability or add desserts to your takeaway order.</p>
        <div className="actions">
          <a className="btn green" href={restaurant.tel}><Phone size={16} aria-hidden="true" /> Call {restaurant.phone}</a>
          <Link className="textlink" href={'/menu' + categoryFragment('sweets')}>View dessert menu <ArrowRight size={16} /></Link>
        </div>
      </section>
      {dessertImage && <Image className="landing-photo" src={dessertImage} alt="Illustrative ras malai and gulab jamun" width={560} height={420} sizes="(max-width: 760px) 91vw, 45vw" />}
    </div>
    <p className="landing-address">Visit {restaurant.address}. <a className="textlink" href={directions}>Get directions</a></p>
  </article>
}
