import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Clock, MapPin, Phone } from 'lucide-react'
import { comboCondition, combos, money } from '@/lib/menu-data'
import { categoryFragment, menuCategories } from '@/lib/menu-categories'
import { directions, restaurant } from '@/lib/restaurant'
import { OpenStatus } from './open-status'

const categories = [
  ['vegetarian', 'Vegetarian'], ['chicken', 'Chicken'], ['lamb', 'Lamb'], ['street-food', 'Street Food & Snacks'],
  ['indo-chinese', 'Indo-Chinese'], ['biryani-rice', 'Biryani & Rice'], ['breads', 'Tandoori Breads'],
  ['sides', 'Sides'], ['sweets', 'Sweets & Desserts'], ['drinks', 'Drinks'],
].flatMap(([id, title]) => {
  const category = menuCategories.find(entry => entry.id === id)
  return category ? [{ ...category, title }] : []
})

export function Hero() {
  return <section className="hero" aria-labelledby="hero-heading">
    <div className="wrap hero-inner">
      <div className="hero-copy">
        <h1 id="hero-heading">Real flavours.<br /><em>Real Indian Taste.</em></h1>
        <p>Authentic Indian food, sweets and takeaway in the heart of Hamilton.</p>
        <div className="actions">
          <Link className="btn hero-menu" href="/menu">View Our Menu <ArrowRight size={17} /></Link>
          <a className="btn gold-button" href={restaurant.tel}><Phone size={16} aria-hidden="true" /> Call to Order</a>
        </div>
        <div className="hero-info">
          <span><Clock size={16} aria-hidden="true" /> Open 7 days · {restaurant.hours}</span>
          <a href={directions}><MapPin size={16} aria-hidden="true" /> 44 Avalon Drive, Hamilton</a>
          <span>Dine-in & takeaway <OpenStatus /></span>
        </div>
      </div>
      <div className="hero-visual"><Image src="/images/indian-spread.webp" alt="Illustrative spread of Indian curries and tandoori bread" fill preload sizes="(max-width: 760px) 100vw, 61vw" /></div>
    </div>
  </section>
}

export function Deals() {
  return <section className="deals" aria-labelledby="deals-heading"><div className="wrap section">
    <div className="section-heading"><p className="eyebrow">Thalis & combo deals</p><h2 id="deals-heading">Great Food. Even Better Value.</h2></div>
    <div className="deal-grid">{combos.map(deal => <article key={deal.id} className="deal">
      {deal.image && <Image src={deal.image} alt="" width={440} height={280} sizes="(max-width: 720px) 90vw, 30vw" />}
      <div className="deal-copy"><h3>{deal.name}</h3><strong className="deal-price">{money(deal.cents)}</strong><p>{deal.description}</p><a className="textlink deal-call" href={restaurant.tel}><Phone size={14} aria-hidden="true" /> Call to Order</a></div>
    </article>)}</div>
    <p className="combo-condition">{comboCondition}</p>
  </div></section>
}

export function Categories() {
  return <section className="wrap section" aria-labelledby="explore-heading">
    <div className="section-heading"><h2 id="explore-heading">Explore Our Menu</h2></div>
    <div className="category-grid">{categories.map(({ title, id, image }) => <Link className="category" key={id} href={'/menu' + categoryFragment(id)}>
      <div className="category-image"><Image src={image} alt="" width={400} height={240} sizes="(max-width: 760px) 46vw, 30vw" /></div>
      <span>{title}<ArrowUpRight size={17} /></span>
    </Link>)}</div>
    <Link href="/menu" className="textlink">View the full menu <ArrowRight size={17} /></Link>
  </section>
}

