'use client'

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import { menuCategories, categoryFragment } from '@/lib/menu-categories'
import { comboCondition, menuSections, money, type Dietary, type MenuItem } from '@/lib/menu-data'
import { CategorySidebar } from './category-sidebar'

const filters = [
  { value: 'all', label: 'All dishes' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'non-vegetarian', label: 'Non-Vegetarian' },
] as const
type Filter = 'all' | Dietary

function subscribeToHash(update: () => void) {
  window.addEventListener('hashchange', update)
  return () => window.removeEventListener('hashchange', update)
}

function readCategory() {
  const id = window.location.hash.slice(1)
  return menuCategories.find(category => categoryFragment(category.id).slice(1) === id)?.id ?? 'all'
}

function desktopReadingRange(headerHeight: number, lastSection?: HTMLElement | null) {
  const offset = headerHeight + 24
  const end = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  const start = Math.max(0, end - 320)
  const lastTop = lastSection ? lastSection.getBoundingClientRect().top + window.scrollY : 0
  // Near the footer the last heading cannot always reach the usual reading line.
  const extra = Math.max(0, lastTop - end - offset + 2)
  const rate = extra / Math.max(1, end - start)
  return { offset, start, rate }
}

function scrollToSection(section: HTMLElement) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const behavior = reduced ? 'instant' : 'smooth'
  section.focus({ preventScroll: true })
  const header = document.querySelector<HTMLElement>('.site-header')
  if (header && window.matchMedia('(min-width: 1024px)').matches) {
    const last = section.parentElement?.querySelector<HTMLElement>('.menu-section:last-child')
    const { offset, start, rate } = desktopReadingRange(header.offsetHeight, last)
    const target = section.getBoundingClientRect().top + window.scrollY - offset + 4
    const top = target <= start ? target : start + (target - start) / (1 + rate)
    window.scrollTo({ top, behavior })
    return
  }
  section.scrollIntoView({ block: 'start', behavior })
}

function VegetarianMark() {
  return <span className="veg-mark" role="img" aria-label="Vegetarian" />
}

function MenuRow({ item, grouped }: { item: MenuItem; grouped: boolean }) {
  const Heading = grouped ? 'h4' : 'h3'
  return <li id={item.id} className="menu-row" tabIndex={-1}>
    <div className="menu-row-heading">
      <Heading>{item.dietary === 'vegetarian' && <VegetarianMark />}{item.name}</Heading>
      {!item.variants && <strong>{money(item.cents)}</strong>}
    </div>
    {item.variants && <dl className="price-variants">{item.variants.map(variant =>
      <div key={variant.label}><dt>{variant.label}</dt><dd>{money(variant.cents)}</dd></div>,
    )}</dl>}
    {item.description && <p>{item.description}</p>}
  </li>
}

function DealCard({ item }: { item: MenuItem }) {
  return <li id={item.id} className="menu-row menu-deal-card" tabIndex={-1}>
    {item.image && <Image src={item.image} alt="" width={440} height={330} sizes="(max-width: 600px) 91vw, 30vw" />}
    <div>
      <div className="menu-row-heading">
        <h3>{item.dietary === 'vegetarian' && <VegetarianMark />}{item.name}</h3>
        <strong>{money(item.cents)}</strong>
      </div>
      <p>{item.description}</p>
    </div>
  </li>
}

export function DigitalMenu({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [current, setCurrent] = useState('')
  const [sticky, setSticky] = useState(false)
  const [tileScroll, setTileScroll] = useState({ left: false, right: false })
  const selected = useSyncExternalStore(subscribeToHash, readCategory, () => 'all')
  const photos = useRef<HTMLElement>(null)
  const toolbar = useRef<HTMLElement>(null)
  const sidebar = useRef<HTMLElement>(null)
  const layout = useRef<HTMLDivElement>(null)
  const column = useRef<HTMLDivElement>(null)
  const searchInput = useRef<HTMLInputElement>(null)
  const jumpTo = useRef<string | null>(null)
  const search = query.trim().toLocaleLowerCase('en-NZ')
  const focused = selected !== 'all' && !search
  const matching = menuCategories.map(category => {
    const sections = category.sections.flatMap(id => {
      const section = menuSections.find(entry => entry.id === id)
      if (!section) return []
      const items = section.items.filter(item => item.available && (filter === 'all' || item.dietary === filter) &&
        [item.name, item.description].some(text => text?.toLocaleLowerCase('en-NZ').includes(search)))
      return items.length ? [{ ...section, items }] : []
    })
    return { ...category, sections, grouped: category.sections.length > 1, count: sections.reduce((total, section) => total + section.items.length, 0) }
  }).filter(category => category.count)

  const visible = focused ? matching.filter(category => category.id === selected) : matching
  const count = visible.reduce((total, category) => total + category.count, 0)
  const filtering = Boolean(search || filter !== 'all')
  const visibleIds = visible.map(category => category.id).join(' ')
  const active = visible.some(category => category.id === current) ? current : visible[0]?.id

  useEffect(() => {
    const row = photos.current
    if (!row) return
    function measure() {
      if (!row) return
      const left = row.scrollLeft > 1
      const right = row.scrollLeft + row.clientWidth < row.scrollWidth - 1
      setTileScroll(previous => previous.left === left && previous.right === right ? previous : { left, right })
    }
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(row)
    row.addEventListener('scroll', measure, { passive: true })
    return () => {
      resize.disconnect()
      row.removeEventListener('scroll', measure)
    }
  }, [visibleIds, focused])

  useEffect(() => {
    const tiles = photos.current
    const bar = toolbar.current
    const header = document.querySelector<HTMLElement>('.site-header')
    const grid = layout.current
    const content = column.current
    if (!tiles || !bar || !header || !grid || !content) return
    const sections = visibleIds.split(' ').flatMap(id => {
      const section = document.getElementById(id)
      return section ? [section] : []
    })
    let frame = 0

    function measure() {
      if (!tiles || !bar || !header || !grid) return
      const headerBottom = header.getBoundingClientRect().bottom
      grid.style.setProperty('--menu-header-offset', header.offsetHeight + 'px')
      const desktop = window.matchMedia('(min-width: 1024px)').matches
      const docked = !desktop && tiles.getBoundingClientRect().bottom <= headerBottom + 1
      setSticky(docked)
      if (!desktop && !docked) {
        setCurrent(sections[0]?.id ?? '')
        return
      }
      let readingLine = headerBottom + bar.offsetHeight + 20
      if (desktop) {
        const { offset, start, rate } = desktopReadingRange(header.offsetHeight, sections.at(-1))
        readingLine = offset + Math.max(0, window.scrollY - start) * rate
      }
      let next = sections[0]
      for (const section of sections) {
        if (!section || section.getBoundingClientRect().top > readingLine) break
        next = section
      }
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        next = sections.at(-1) ?? next
      }
      setCurrent(next?.id ?? '')
    }

    function schedule() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const resize = new ResizeObserver(schedule)
    resize.observe(tiles)
    resize.observe(bar)
    resize.observe(header)
    resize.observe(content)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [visibleIds])

  useLayoutEffect(() => {
    for (const nav of [photos.current, toolbar.current]) {
      if (nav === photos.current && !focused) continue
      const link = nav?.querySelector('[aria-current="location"]')
      if (!nav?.clientWidth || !link) continue
      const bounds = nav.getBoundingClientRect()
      const target = link.getBoundingClientRect()
      if (target.left < bounds.left || target.right > bounds.right) {
        nav.scrollTo({
          left: nav.scrollLeft + target.left - bounds.left - (bounds.width - target.width) / 2,
          behavior: 'instant',
        })
      }
    }
    const nav = sidebar.current
    const link = nav?.querySelector('[aria-current="location"]')
    if (!nav?.clientHeight || !link) return
    const bounds = nav.getBoundingClientRect()
    const target = link.getBoundingClientRect()
    if (target.top < bounds.top || target.bottom > bounds.bottom) {
      nav.scrollTo({
        top: nav.scrollTop + target.top - bounds.top - (bounds.height - target.height) / 2,
        behavior: 'instant',
      })
    }
  }, [active, focused, sticky])

  useEffect(() => {
    if (!jumpTo.current || jumpTo.current !== selected) return
    jumpTo.current = null
    const section = document.getElementById(selected)
    if (section) scrollToSection(section)
    else searchInput.current?.focus()
  }, [selected])

  function chooseCategory(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (focused && selected !== id) {
      jumpTo.current = id
      return
    }
    const section = document.getElementById(id)
    if (!section) return
    event.preventDefault()
    scrollToSection(section)
  }

  function moveTiles(direction: number) {
    const row = photos.current
    if (!row) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    row.scrollBy({ left: direction * row.clientWidth * .85, behavior: reduced ? 'instant' : 'smooth' })
  }

  const categories = menuCategories.filter(category => matching.some(entry => entry.id === category.id))
  const categoryHref = (id: string) => focused ? categoryFragment(id) : '#' + id

  return <div className="menu-layout" ref={layout}>
    <CategorySidebar categories={categories} active={active} navigationRef={sidebar} categoryHref={categoryHref} onCategoryClick={chooseCategory} />
    <div className="menu-content" ref={column}>
    {children}
    <div className="search-panel">
      <label htmlFor="dish-search">Search the full menu</label>
      <div className="search-field"><Search size={21} aria-hidden="true" /><input ref={searchInput} id="dish-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Try Butter Chicken or chickpeas" />
        {query && <button type="button" className="iconbutton" aria-label="Clear search" onClick={() => { setQuery(''); searchInput.current?.focus() }}><X size={18} aria-hidden="true" /></button>}
      </div>
      <div className="filter-group" role="group" aria-label="Filter by diet">
        {filters.map(({ value, label }) => <button key={value} className="btn outline" type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}
        {filtering && <button className="textlink" type="button" onClick={() => { setQuery(''); setFilter('all') }}>Clear filters</button>}
      </div>
    </div>
    <div className="menu-tile-controls">
    <button className="iconbutton outline" type="button" aria-label="Scroll category photos left" aria-controls="menu-category-photos" disabled={!tileScroll.left} onClick={() => moveTiles(-1)}><ChevronLeft size={20} aria-hidden="true" /></button>
    <nav id="menu-category-photos" className="menu-tiles" ref={photos} aria-label="Photographic menu categories">
      {categories.map(({ id, name, image }) => <a key={id} href={categoryHref(id)}
        aria-current={active === id ? 'location' : undefined} onClick={event => chooseCategory(event, id)}>
        <Image src={image} width={110} height={110} sizes="(max-width: 760px) 80px, 100px" alt="" />
        <span>{name}</span>
      </a>)}
    </nav>
    <button className="iconbutton outline" type="button" aria-label="Scroll category photos right" aria-controls="menu-category-photos" disabled={!tileScroll.right} onClick={() => moveTiles(1)}><ChevronRight size={20} aria-hidden="true" /></button>
    </div>
    <div className="menu-toolbar">
      <nav className="category-nav" ref={toolbar} aria-label="Menu categories" inert={!sticky}>
        {focused && <a className="menu-show-all" href={categoryFragment('all')}>Show All Categories</a>}
        {categories.map(({ id, name }) => <a key={id} href={categoryHref(id)}
          aria-current={active === id ? 'location' : undefined} onClick={event => chooseCategory(event, id)}>{name}</a>)}
      </nav>
    </div>
    <div className="menu-sections">
      <div className="menu-options">
        {focused && <a className="textlink menu-show-all" href={categoryFragment('all')}>Show All Categories</a>}
        <span className="veg-legend"><span className="veg-mark" aria-hidden="true" /> Vegetarian</span>
      </div>
      <div className="search-results" role="status" aria-live="polite">{filtering && (count ? count + (count === 1 ? ' matching item' : ' matching items') : 'No dishes match your search or filters.')}</div>
      {visible.map(category => <section key={category.id} id={category.id} tabIndex={-1} className="menu-section" aria-labelledby={category.id + '-heading'}>
        <div className="menu-category-title"><h2 id={category.id + '-heading'}>{category.name}</h2><span>{category.count} {category.id === 'combos' ? (category.count === 1 ? 'deal' : 'deals') : (category.count === 1 ? 'dish' : 'dishes')}</span></div>
        {category.id === 'combos' ? <>
          <ul className="menu-deals">{category.sections.flatMap(section => section.items.map(item => <DealCard key={item.id} item={item} />))}</ul>
          <p className="combo-condition">{comboCondition}</p>
        </> : category.sections.map(section => <div id={section.id !== category.id ? section.id : undefined} className="menu-subsection" key={section.id}>
          {category.grouped && <h3 className="menu-subheading">{section.name}</h3>}
          <ul className="menu-grid">{section.items.map(item => <MenuRow key={item.id} item={item} grouped={category.grouped} />)}</ul>
        </div>)}
      </section>)}
    </div>
    <p className="allergy-note">If you have an allergy or dietary requirement, please speak with our staff before ordering.</p>
    </div>
  </div>
}

