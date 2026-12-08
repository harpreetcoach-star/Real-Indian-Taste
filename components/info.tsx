'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, MapPin } from 'lucide-react'
import { pickupNames, restaurant } from '@/lib/restaurant'
import { useShop } from './store'

export function About() {
  return <>
    <section className="wrap split about-page about-story">
      <div><div className="eyebrow"><span className="rule" /> Indian kitchen · {restaurant.region}</div>
        <h1>Made for sharing.</h1>
        <p>Start with chaat, tear a piece of warm naan and make room for another spoonful of biriyani. At Real Indian Taste, you can build a meal around whatever everyone at the table is craving.</p>
        <Link className="textlink" href="/menu">Explore the menu <ArrowRight size={17} /></Link>
      </div>
      <figure className="story-photo"><Image src="/tandoor-story.webp" alt="Hands lifting naan above a clay tandoor" width={900} height={640}
        className="storyimg" sizes="(max-width:760px) 89vw, 43vw" />
        <figcaption>Illustrative tandoor cooking scene</figcaption></figure>
    </section>
    <section className="about-street"><div className="wrap split about-story">
      <figure className="story-photo"><Image src="/menu-channa-bhature.webp" alt="Puffed bhature served with spiced chickpeas" width={640} height={430}
        className="storyimg" sizes="(max-width:760px) 89vw, 43vw" />
        <figcaption>Channa Bhature · Illustrative food photography</figcaption></figure>
      <div><div className="eyebrow"><span className="rule" /> Punjabi street food</div>
        <h2>Chaat, crunch and chutney.</h2>
        <p>Shatter the crisp shell of a pani puri, scoop chickpea masala with a piece of bhature, or start with a samosa and tangy chutney. Follow the snacks with smoky Chicken Tikka or the slow warmth of Palak Paneer.</p>
      </div>
    </div></section>
    <section className="wrap split about-story about-nawton">
      <div><div className="eyebrow"><MapPin size={16} /> {restaurant.region}</div>
        <h2>Find us on Avalon Drive.</h2>
        <p>Our Nawton address is <strong>{restaurant.street}</strong>. Plan your visit, check opening hours, or browse the pickup menu before choosing what to share.</p>
        <Link className="textlink" href="/contact">Hours &amp; directions <ArrowRight size={17} /></Link>
      </div>
      <figure className="story-photo"><Image src="/naan.webp" alt="Garlic naan with fresh coriander" width={632} height={424}
        className="storyimg" sizes="(max-width:760px) 89vw, 43vw" />
        <figcaption>Garlic naan · Illustrative food photography</figcaption></figure>
    </section>
    <section className="order-band"><div className="wrap between">
      <h2>Bring something to the table.</h2>
      <Link className="btn gold-button" href="/menu">Order Online <ArrowRight size={17} /></Link>
    </div></section>
  </>
}

export function Contact() {
  const [sent, setSent] = useState(false)
  const { settings } = useShop()
  const map = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${restaurant.street}, ${restaurant.region} ${restaurant.postcode}`)
  return <section className="wrap section contact-page"><div className="eyebrow">{restaurant.region}</div><h1>Visit the kitchen.</h1>
    <div className="split"><div className="visit-details">
      <h2>{restaurant.street}</h2><address>{restaurant.region} {restaurant.postcode}</address>
      <p><a href={`tel:${restaurant.phone.replaceAll(' ', '')}`}>{restaurant.phone}</a></p>
      <h3>Opening hours</h3><p>{settings.hours}{settings.hours !== restaurant.hours && ' (demo hours)'}</p>
      <p className="muted">Address, phone and regular hours are from the <a href={restaurant.listing}>public listing</a>.</p>
      <a className="btn outline" href={map}>Get directions</a>
    </div><form className="panel form" onSubmit={event => { event.preventDefault(); setSent(true) }}>
      <h2>Enquiry preview</h2><p>Try the form with a sample name and topic.</p>
      <label>Sample name<select onChange={() => setSent(false)}>{pickupNames.map(name => <option key={name}>{name}</option>)}</select></label>
      <label>Sample enquiry<select onChange={() => setSent(false)}>
        <option>Ask about a dish</option><option>Ask about pickup</option><option>Ask about opening hours</option>
      </select></label>
      <button className="btn green">Preview enquiry</button>
      {sent && <p role="status">Enquiry preview complete. No message was sent.</p>}
    </form></div>
  </section>
}

