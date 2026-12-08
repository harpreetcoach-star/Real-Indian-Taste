'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRef, useState, type PointerEvent } from 'react'
import { ArrowLeft, ArrowRight, Clock, MapPin, Phone, Plus } from 'lucide-react'
import { money, restaurant } from '@/lib/restaurant'
import { useShop } from './store'

const collections = ['Kitchen picks', 'Vegetarian', 'Meat', 'Starters', 'Snacks'] as const
const featured = ['butter', 'tikka', 'paneer', 'naan', 'biriyani', 'chaat', 'chana-samosa', 'punjabi-thali']

function KitchenCarousel() {
  const { menu, select, quickAdd } = useShop()
  const [collection, setCollection] = useState<typeof collections[number]>('Kitchen picks')
  const track = useRef<HTMLUListElement>(null)
  const drag = useRef<{ id: number; x: number; left: number } | null>(null)
  const items = collection === 'Kitchen picks'
    ? featured.flatMap(id => menu.filter(dish => dish.id === id))
    : menu.filter(dish => {
      if (collection === 'Vegetarian') return dish.vegetarian
      if (collection === 'Meat') return !dish.vegetarian
      if (collection === 'Starters') return dish.category === 'Starters' || dish.category === 'Tandoor'
      return dish.category === 'Snacks' || dish.category === 'Street food'
    }).sort((a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image)))

  function scroll(direction: number) {
    const list = track.current
    const card = list?.firstElementChild
    const next = card?.nextElementSibling
    if (list && card && next) {
      const step = next.getBoundingClientRect().left - card.getBoundingClientRect().left
      list.scrollBy({ left: direction * step })
    }
  }

  function startDrag(event: PointerEvent<HTMLUListElement>) {
    if (event.pointerType !== 'mouse' || event.button !== 0 || (event.target as HTMLElement).closest('button, a')) return
    drag.current = { id: event.pointerId, x: event.clientX, left: event.currentTarget.scrollLeft }
  }

  function moveDrag(event: PointerEvent<HTMLUListElement>) {
    const start = drag.current
    const list = event.currentTarget
    if (!start || start.id !== event.pointerId) return
    const distance = event.clientX - start.x
    if (!list.hasPointerCapture(start.id)) {
      if (Math.abs(distance) < 5) return
      list.setPointerCapture(start.id)
      list.classList.add('is-dragging')
    }
    list.scrollLeft = start.left - distance
  }

  function endDrag(event: PointerEvent<HTMLUListElement>) {
    if (drag.current?.id !== event.pointerId) return
    drag.current = null
    event.currentTarget.classList.remove('is-dragging')
  }

  return <section className="wrap kitchen-collection" id="gallery" aria-labelledby="kitchen-menu">
    <div className="collection-header">
      <div><h2 id="kitchen-menu">Signature dishes</h2>
        <p className="photo-note">Illustrative food photography · Sample prices marked</p></div>
      <Link className="textlink" href="/menu">View full menu <ArrowRight size={17} /></Link>
    </div>
    <div className="collection-toolbar">
      <div className="filters collection-filters" aria-label="Dish collections">
        {collections.map(name => <button key={name} aria-pressed={collection === name} onClick={() => {
          setCollection(name)
          track.current?.scrollTo({ left: 0, behavior: 'instant' })
        }}>{name}</button>)}
      </div>
      <div className="collection-arrows">
        <button className="iconbutton" type="button" aria-label="Scroll dishes left" onClick={() => scroll(-1)}><ArrowLeft size={19} /></button>
        <button className="iconbutton" type="button" aria-label="Scroll dishes right" onClick={() => scroll(1)}><ArrowRight size={19} /></button>
      </div>
    </div>
    <ul ref={track} className="collection-track" aria-label={collection} tabIndex={0}
      onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag}
      onPointerCancel={endDrag} onLostPointerCapture={endDrag} onPointerLeave={event => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) endDrag(event)
      }}>
      {items.map(dish => <li className="collection-card" key={dish.id}>
        {dish.image && <div className="collection-image"><Image src={dish.image} alt="" fill draggable={false}
          sizes="(max-width: 560px) 74vw, (max-width: 900px) 34vw, 300px" /></div>}
        <div className="collection-content">
          <span className="eyebrow">{dish.category}</span>
          <h3 aria-label={dish.name}><button className="dish-title" aria-label={`Choose ${dish.name}`} disabled={!dish.available}
            onClick={() => select(dish)}>{dish.name}</button></h3><p>{dish.desc}</p>
          <div className="between">
            <div><strong>{money(dish.price)}</strong>{dish.demoPrice && <small> demo price</small>}</div>
            {dish.available ? <button className="iconbutton choose" aria-label={`Add ${dish.name} to bag`} onClick={() => void quickAdd(dish)}><Plus size={19} /></button>
              : <small>Unavailable</small>}
          </div>
        </div>
      </li>)}
    </ul>
  </section>
}

export function Home() {
  const { settings } = useShop()
  return <>
    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow"><span className="rule" />Indian kitchen · Hamilton</div>
        <h1>Real flavours.<br /> <em>Real Indian Taste.</em></h1>
        <p>Fragrant biriyani, Punjabi street food and tandoor favourites on Avalon Drive.</p>
        <div className="actions">
          <Link className="btn gold-button" href="/menu">Order Online <ArrowRight size={17} /></Link>
          <Link className="btn hero-secondary" href="#gallery">Explore Menu</Link>
        </div>
        <Link className="hero-location" href="/contact"><MapPin size={15} /> {restaurant.street}</Link>
      </div>
      <figure className="hero-photo">
        <Image src="/hero.webp" alt="Indian feast with curry, naan and rice" fill preload sizes="(max-width: 760px) 100vw, 57vw" />
        <figcaption>Illustrative food photography</figcaption>
      </figure>
    </section>
    <KitchenCarousel />
    <section className="location-strip"><div className="wrap visit-home">
      <div><h2>From our Nawton kitchen.</h2>
        <p>Real Indian Taste brings Punjabi street food, fragrant biriyani and tandoor dishes to Avalon Drive in Hamilton.</p></div>
      <ul className="visit-home-details">
        <li><MapPin size={18} /><Link href="/contact">{restaurant.street}, {restaurant.region}</Link></li>
        <li><Clock size={18} /><span>{settings.hours}{settings.hours !== restaurant.hours && ' (demo hours)'}</span></li>
        <li><Phone size={18} /><a href={`tel:${restaurant.phone.replaceAll(' ', '')}`}>{restaurant.phone}</a></li>
      </ul>
    </div></section>
    <section className="order-band"><div className="wrap between">
      <h2>What’s for dinner?</h2>
      <Link className="btn gold-button" href="/menu">Order Online <ArrowRight size={17} /></Link>
    </div></section>
  </>
}

