'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { Heart, Plus, Search } from 'lucide-react'
import { money, type Dish } from '@/lib/restaurant'
import { useShop } from './store'

export function DishList({ items }: { items: Dish[] }) {
  const { select, quickAdd, favourites, toggleFavourite } = useShop()
  const ordered = [...items].sort((a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image)))
  return <div className="dish-list">{ordered.map(dish => <article className="dish-entry" key={dish.id}>
    {dish.image ? <div className="dish-thumbnail"><Image fill src={dish.image} alt=""
      sizes="(max-width:700px) 95px, (max-width:1040px) 44vw, (max-width:1450px) 29vw, 410px" /></div>
      : <div className="dish-thumbnail dish-thumbnail-empty" aria-hidden="true"><span>{dish.category}</span></div>}
    <div className="dish-copy">
      <p className="dish-category">{dish.category} · {dish.vegetarian ? 'Vegetarian' : 'Non-vegetarian'}</p>
      <h3 aria-label={dish.name}><button className="dish-title" disabled={!dish.available} aria-label={`Choose ${dish.name}`}
        onClick={() => select(dish)}>{dish.name}</button></h3>
      <p>{dish.desc}</p>
      <div className="dish-price"><strong>{money(dish.price)}</strong>{dish.demoPrice && <small> demo price</small>}
        {!dish.available && <small className="dish-unavailable">Unavailable</small>}</div>
    </div>
    <div className="dish-tools">
      <button className="iconbutton" aria-label={`Favourite ${dish.name}`} aria-pressed={favourites.includes(dish.id)}
        onClick={() => toggleFavourite(dish.id)}><Heart size={17} fill={favourites.includes(dish.id) ? 'currentColor' : 'none'} /></button>
      <button className="iconbutton choose" disabled={!dish.available} aria-label={`Add ${dish.name} to bag`}
        onClick={() => void quickAdd(dish)}><Plus size={20} /></button>
    </div>
  </article>)}</div>
}

export function MenuPage() {
  const { menu } = useShop()
  const [category, setCategory] = useState('All dishes')
  const [diet, setDiet] = useState('All diets')
  const [query, setQuery] = useState('')
  const results = useRef<HTMLDivElement>(null)
  const categories = ['All dishes', ...new Set(menu.map(dish => dish.category))]
  const items = menu.filter(dish =>
    (!categories.includes(category) || category === 'All dishes' || dish.category === category) &&
    (diet === 'All diets' || dish.vegetarian === (diet === 'Vegetarian')) &&
    `${dish.name} ${dish.desc}`.toLowerCase().includes(query.toLowerCase().trim()))
  return <section className="wrap section menu-page">
    <div className="eyebrow">Pickup · Prices in NZD</div><h1>The menu</h1>
    <div className="menu-controls">
      <label className="search"><Search size={18} /><input type="search" placeholder="Search dishes" aria-label="Search dishes" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label>Diet <select value={diet} onChange={event => setDiet(event.target.value)}>{['All diets', 'Vegetarian', 'Non-vegetarian'].map(value => <option key={value}>{value}</option>)}</select></label>
    </div>
    <p className="photo-note">Illustrative food photography · Sample prices marked</p>
    <div className="menu-category-bar"><div className="filters menu-category-track" role="group" aria-label="Menu categories">{categories.map(value =>
      <button aria-pressed={category === value} key={value} onClick={() => {
        setCategory(value)
        if (results.current && results.current.getBoundingClientRect().top < 150) {
          results.current.scrollIntoView({ behavior: 'instant' })
        }
      }}>{value}</button>)}</div></div>
    <div id="menu-results" ref={results}>{items.length ? <DishList items={items} /> : <p role="status">No dishes match these filters.</p>}</div>
  </section>
}

