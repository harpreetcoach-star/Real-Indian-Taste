'use client'

import { useEffect, useRef, useState, type PointerEvent } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import { featuredItems, money } from '@/lib/menu-data'

export function TopPicks() {
  const track = useRef<HTMLDivElement>(null)
  const period = useRef(0)
  const pausedByInteraction = useRef(false)
  const drag = useRef<{ start: number; offset: number; moved: boolean } | null>(null)
  const touchPauseUntil = useRef(0)
  const suppressClick = useRef(false)
  const [playing, setPlaying] = useState(true)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const list = track.current
    const first = list?.querySelector<HTMLElement>('[data-copy="original"]')
    const second = first?.nextElementSibling as HTMLElement | null
    if (!list || !first || !second) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotion = () => setReduced(motion.matches)
    updateMotion()
    motion.addEventListener('change', updateMotion)
    const measure = () => {
      const oldPeriod = period.current
      period.current = second.offsetLeft - first.offsetLeft
      if (!oldPeriod && period.current) list.scrollLeft = period.current
    }
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(list)
    return () => {
      resize.disconnect()
      motion.removeEventListener('change', updateMotion)
    }
  }, [])

  useEffect(() => {
    if (!playing || reduced) return
    const list = track.current
    if (!list) return
    let frame = 0
    let previous = 0
    let remainder = 0
    function tick(now: number) {
      if (previous && !pausedByInteraction.current && !drag.current && now >= touchPauseUntil.current && list && period.current) {
        remainder += Math.min(now - previous, 40) * 0.031
        const pixels = Math.floor(remainder)
        remainder -= pixels
        if (pixels) {
          const next = list.scrollLeft + pixels
          list.scrollLeft = next >= period.current * 2 ? next - period.current : next
        }
      }
      previous = now
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, reduced])

  function move(direction: number) {
    const list = track.current
    const first = list?.querySelector<HTMLElement>('.pick')
    if (!list || !first || !period.current) return
    const width = first.getBoundingClientRect().width + 16
    if (list.scrollLeft < width) list.scrollLeft += period.current
    if (list.scrollLeft > period.current * 2 + width) list.scrollLeft -= period.current
    list.scrollBy({ left: direction * width, behavior: reduced ? 'instant' : 'smooth' })
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    suppressClick.current = false
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    drag.current = { start: event.clientX, offset: event.currentTarget.scrollLeft, moved: false }
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current
    if (!start) return
    const distance = event.clientX - start.start
    if (!start.moved && Math.abs(distance) < 6) return
    start.moved = true
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.scrollLeft = start.offset - distance
  }

  return <section className="wrap section picks" aria-labelledby="top-picks"
    onMouseEnter={() => { pausedByInteraction.current = true }}
    onMouseLeave={event => { pausedByInteraction.current = event.currentTarget.contains(document.activeElement) }}
    onFocus={() => { pausedByInteraction.current = true }}
    onBlur={event => { pausedByInteraction.current = event.currentTarget.matches(':hover') || event.currentTarget.contains(event.relatedTarget) }}>
    <div className="section-heading between">
      <div><h2 id="top-picks">Restaurant Top Picks</h2><p>Discover something delicious from our menu.</p></div>
      <div className="carousel-controls">
        <button className="iconbutton outline" aria-label="Previous dishes" onClick={() => move(-1)}><ArrowLeft size={18} /></button>
        <button className="iconbutton outline" aria-label={playing && !reduced ? 'Pause carousel' : 'Play carousel'} disabled={reduced} onClick={() => setPlaying(!playing)}>{playing && !reduced ? <Pause size={17} /> : <Play size={17} />}</button>
        <button className="iconbutton outline" aria-label="Next dishes" onClick={() => move(1)}><ArrowRight size={18} /></button>
      </div>
    </div>
    <div className="pick-track" ref={track}
      onTouchStart={() => { touchPauseUntil.current = Infinity }}
      onTouchEnd={() => { touchPauseUntil.current = performance.now() + 1500 }}
      onTouchCancel={() => { touchPauseUntil.current = performance.now() + 1500 }}
      onPointerDown={startDrag} onPointerMove={moveDrag}
      onPointerUp={() => { suppressClick.current = Boolean(drag.current?.moved); drag.current = null }}
      onPointerCancel={() => { drag.current = null }}
      onPointerLeave={() => { if (!drag.current?.moved) drag.current = null }}
      onDragStart={event => event.preventDefault()}
      onClickCapture={event => { if (suppressClick.current) { event.preventDefault(); suppressClick.current = false } }}>
      {['before', 'original', 'after'].map(copy => <ul className="pick-list" data-copy={copy} key={copy} aria-hidden={copy !== 'original' || undefined}>
        {featuredItems.map(item => <li className="pick" key={item.id}>
          <Link href={'/menu#' + item.id} tabIndex={copy === 'original' ? undefined : -1}>
            <div className="pick-photo">
              {item.image ? <Image src={item.image} alt="" width={360} height={260} sizes="(max-width: 600px) 56vw, (max-width: 900px) 34vw, 21vw" /> : <span className="pick-placeholder" aria-hidden="true" />}
              {item.id === 'vegetable-samosa-1-pc' && <span className="pick-badge">No. 1 Pick</span>}
            </div>
            <div className="pick-details"><h3>{item.name}</h3><strong>{money(item.cents)}</strong></div>
            <span className="diet-label">
              {item.dietary === 'vegetarian' ? 'Vegetarian' : 'Non-vegetarian'}
              {item.variants?.map(variant => variant.cents === item.cents ? ' · ' + variant.label : null)}
            </span>
          </Link>
        </li>)}
      </ul>)}
    </div>
    <Link className="textlink" href="/menu">Browse the full menu <ArrowRight size={17} /></Link>
  </section>
}

