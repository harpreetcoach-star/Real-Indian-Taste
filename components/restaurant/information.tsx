import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, MapPin, Phone } from 'lucide-react'
import { directions, restaurant } from '@/lib/restaurant'
import { LocationMap } from './location-map'
import { OpenStatus } from './open-status'

export const aboutCopy = 'Real Indian Taste brings together authentic Indian flavours, street food and comforting meals in Hamilton. From vegetarian curries and tandoori breads to chicken, lamb and Indian sweets, there’s something for everyone.'

export function AboutPreview() {
  return <section className="wrap section about-preview" aria-labelledby="about-heading">
    <Image className="about-photo" src="/tandoor-story.webp" alt="Illustrative image of tandoori bread being lifted from a tandoor oven" width={760} height={540} sizes="(max-width: 760px) 91vw, 48vw" />
    <div><h2 id="about-heading">Authentic flavours. A warm welcome.</h2><p>{aboutCopy}</p><Link className="textlink" href="/about">About us <ArrowUpRight size={16} /></Link></div>
  </section>
}

export function Catering({ standalone = false }: { standalone?: boolean }) {
  const Heading = standalone ? 'h1' : 'h2'
  return <section className="wrap section catering" aria-labelledby="catering-heading">
    <Image className="catering-photo" src="/images/catering-buffet.webp" alt="Illustrative Indian buffet with curries, rice and naan" width={760} height={600} sizes="(max-width: 720px) 94vw, 48vw" />
    <div>
      <p className="eyebrow">Catering in Hamilton</p>
      <Heading id="catering-heading">Good food for every occasion.</Heading>
      <p>Bring the flavours of Real Indian Taste to your next celebration.</p>
      <ul className="occasions"><li>Weddings & receptions</li><li>Birthdays & private functions</li><li>Business conferences</li></ul>
      <div className="actions"><a className="btn green" href={restaurant.tel}><Phone size={16} /> Call to Discuss Catering</a><a className="textlink" href={'mailto:' + restaurant.email}>Email enquiry</a></div>
      {!standalone && <Link className="textlink" href="/catering">Explore catering <ArrowUpRight size={16} /></Link>}
    </div>
  </section>
}

export function ContactDetails({ standalone = false }: { standalone?: boolean }) {
  const Heading = standalone ? 'h1' : 'h2'
  return <section className="wrap section contact" aria-labelledby="contact-heading">
    <div>
      <p className="eyebrow">Visit us in Nawton</p>
      <Heading id="contact-heading">Find us in Hamilton.</Heading>
      <dl className="visit-details">
        <div><dt>Address</dt><dd><address><strong>{restaurant.name}</strong><br />{restaurant.address}</address></dd></div>
        <div><dt>Opening hours</dt><dd>Monday–Sunday · {restaurant.hours}<br /><OpenStatus /> · Dine-in & takeaway</dd></div>
      </dl>
      <div className="actions contact-actions"><a className="btn green" href={restaurant.tel}><Phone size={16} aria-hidden="true" /> Call {restaurant.phone}</a><a className="textlink" href={'mailto:' + restaurant.email}>Email us</a></div>
      <Link href="/catering" className="textlink">Catering enquiries <ArrowUpRight size={16} /></Link>
    </div>
    <div className="location-panel">
      <MapPin size={30} aria-hidden="true" />
      <h3>44 Avalon Drive</h3><p>Nawton, Hamilton</p>
      <div className="actions"><a className="btn gold-button" href={directions}>Get Directions <ArrowUpRight size={16} /></a><LocationMap /></div>
    </div>
  </section>
}

