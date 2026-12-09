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
  const touching = useRef(false)
  const manuallyScrolling = useRef(false)
  const settleTimer = useRef(0)
  const resumeAt = useRef(0)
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
      period.current = second.getBoundingClientRect().left - first.getBoundingClientRect().left
      if (!oldPeriod && period.current) list.scrollLeft = period.current
      else if (oldPeriod && oldPeriod !== period.current) list.scrollLeft *= period.current / oldPeriod
    }
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(list)
    return () => {
      resize.disconnect()
      motion.removeEventListener('change', updateMotion)
      window.clearTimeout(settleTimer.current)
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
      if (previous && !pausedByInteraction.current && !manuallyScrolling.current && !drag.current && now >= resumeAt.current && list && period.current) {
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

  function settleScroll() {
    if (!manuallyScrolling.current || touching.current || drag.current) return
    window.clearTimeout(settleTimer.current)
    settleTimer.current = window.setTimeout(() => {
      const list = track.current
      const width = period.current
      if (!list || !width || touching.current || drag.current) return
      // Move to the matching position in the middle copy after native momentum stops.
      const left = list.scrollLeft
      if (left < width - 1) list.scrollLeft = left + width
      else if (left >= width * 2) list.scrollLeft = left - width
      manuallyScrolling.current = false
      resumeAt.current = performance.now() + 750
    }, 180)
  }

  function move(direction: number) {
    const list = track.current
    const cards = list?.querySelector('[data-copy="original"]')?.children
    if (!list || !cards?.[0] || !cards[1]) return
    const width = cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left
    manuallyScrolling.current = true
    list.scrollBy({ left: direction * width, behavior: reduced ? 'instant' : 'smooth' })
    settleScroll()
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
    manuallyScrolling.current = true
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.scrollLeft = start.offset - distance
  }

  function endDrag() {
    suppressClick.current = Boolean(drag.current?.moved)
    drag.current = null
    settleScroll()
  }

  function endTouch() {
    touching.current = false
    settleScroll()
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
      onTouchStart={() => { touching.current = true; manuallyScrolling.current = true }}
      onTouchEnd={event => { if (!event.touches.length) endTouch() }}
      onTouchCancel={endTouch}
      onWheel={event => { if (event.deltaX || event.shiftKey) { manuallyScrolling.current = true; settleScroll() } }}
      onScroll={settleScroll}
      onPointerDown={startDrag} onPointerMove={moveDrag}
      onPointerUp={endDrag} onPointerCancel={endDrag}
      onPointerLeave={() => { if (!drag.current?.moved) drag.current = null }}
      onDragStart={event => event.preventDefault()}
      onClickCapture={event => { if (suppressClick.current) { event.preventDefault(); suppressClick.current = false } }}>
      {['before', 'original', 'after'].map(copy => <ul className="pick-list" data-copy={copy} key={copy} aria-hidden={copy !== 'original' || undefined}>
        {featuredItems.map((item, index) => <li className="pick" key={item.id}>
          <Link href={'/menu#' + item.id} tabIndex={copy === 'original' ? undefined : -1}>
            <div className="pick-photo">
              {item.image ? <Image src={item.image} alt="" width={360} height={260} sizes="(max-width: 600px) 56vw, (max-width: 900px) 34vw, 21vw"
                loading={index < 2 || index >= featuredItems.length - 2 ? 'eager' : 'lazy'} /> : <span className="pick-placeholder" aria-hidden="true" />}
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

