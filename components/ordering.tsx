'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Minus, Plus, X } from 'lucide-react'
import { useShop } from './store'
import { cartTotal, defaultSpice, extras, instructions, lineKey, money, pickupNames, pickupTimes, unitPrice, type Dish, type Line } from '@/lib/restaurant'

export function Modal({ children, close, title, sheet = false }: { children: ReactNode; close: () => void; title: string; sheet?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      dialog?.close()
      document.body.style.overflow = previous
    }
  }, [])
  return <dialog ref={ref} className={sheet ? 'order-sheet' : undefined} aria-label={title} onCancel={close} onClick={event => {
    if (event.target === event.currentTarget) close()
  }}><div className="modalcontent">
    <button className="close iconbutton" onClick={close} aria-label="Close dialog"><X size={20} /></button>
    {children}
  </div></dialog>
}

function Quantity({ qty, change }: { qty: number; change: (qty: number) => void }) {
  return <div className="quantity">
    <button type="button" aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => change(qty - 1)}><Minus size={16} /></button>
    <output aria-label="Quantity">{qty}</output>
    <button type="button" aria-label="Increase quantity" disabled={qty >= 99} onClick={() => change(qty + 1)}><Plus size={16} /></button>
  </div>
}

function Detail({ dish }: { dish: Dish }) {
  const { select, add, menu } = useShop()
  const [qty, setQty] = useState(1)
  const [spice, setSpice] = useState(defaultSpice(dish))
  const [selected, setSelected] = useState<string[]>([])
  const [error, setError] = useState(false)
  const line = { id: dish.id, qty, spice, extras: extras.map(extra => extra.name).filter(name => selected.includes(name)) }
  return <Modal title={dish.name} close={() => select(null)} sheet>
    {dish.image && <Image src={dish.image} className="detailimg" width={632} height={424} alt={dish.name} />}
    <div className="pad"><div className="eyebrow">{dish.category}</div><h2>{dish.name}</h2><p>{dish.desc}</p>
      {dish.category !== 'Breads' && <fieldset><legend>Spice level</legend><div className="filters">
        {['Mild', 'Medium', 'Hot'].map(level => <button key={level} aria-pressed={spice === level} onClick={() => setSpice(level)}>{level}</button>)}
      </div></fieldset>}
      <fieldset className="extras"><legend>Optional extras · demo</legend>{extras.map(extra =>
        <label className="switchrow" key={extra.name}><span><input type="checkbox" checked={selected.includes(extra.name)}
          onChange={event => setSelected(event.target.checked ? [...selected, extra.name] : selected.filter(name => name !== extra.name))} /> {extra.name}</span>
          <span>+{money(extra.price)}</span></label>)}</fieldset>
      {error && <p role="alert">This dish is currently unavailable.</p>}
      <div className="between detail-actions"><Quantity qty={qty} change={setQty} />
        <button className="btn green" onClick={async () => setError(!await add([line]))}>Add to bag · {money(unitPrice(line, menu) * qty)}</button></div>
    </div>
  </Modal>
}

function LineSummary({ line }: { line: Line }) {
  const { menu } = useShop()
  const dish = menu.find(item => item.id === line.id)
  return <><strong>{dish?.name ?? 'Unavailable dish'}</strong>
    <p>{[line.spice, ...line.extras].join(' · ')}{!dish?.available && ' · Unavailable'}</p></>
}

export function Overlays() {
  const { cart, setCart, dish, bag, setBag, menu } = useShop()
  return <>{dish && <Detail key={dish.id} dish={menu.find(item => item.id === dish.id) ?? dish} />}
    {bag && <Modal title="Your bag" close={() => setBag(false)} sheet><div className="pad">
      <div className="eyebrow">Pickup preview</div><h2>Your bag</h2>
      {!cart.length ? <><p>Your bag is empty.</p><Link className="btn green" onClick={() => setBag(false)} href="/menu">Explore menu</Link></> : <>
        {cart.map(line => {
          const key = lineKey(line)
          const name = menu.find(dish => dish.id === line.id)?.name
          return <div className="bagline" key={key}><div><LineSummary line={line} />
            <Quantity qty={line.qty} change={qty => setCart(items => items.map(item => lineKey(item) === key ? { ...item, qty } : item))} /></div>
            <strong>{money(unitPrice(line, menu) * line.qty)}</strong>
            <button className="iconbutton" aria-label={`Remove ${name ?? 'item'}`} onClick={() => setCart(items => items.filter(item => lineKey(item) !== key))}><X size={18} /></button>
          </div>
        })}
        <div className="between subtotal"><strong>Total (NZD)</strong><strong>{money(cartTotal(cart, menu))}</strong></div>
        <Link className="btn green full" href="/checkout" onClick={() => setBag(false)}>Preview checkout <ArrowRight size={17} /></Link>
        <button className="under full" onClick={() => setBag(false)}>Continue browsing</button>
      </>}
    </div></Modal>}
  </>
}

export function Checkout() {
  const { cart, menu, ready, checkout, settings, setBag, orders } = useShop()
  const [submitted, setSubmitted] = useState<string | null>(null)
  const [error, setError] = useState(false)
  const submitting = useRef(false)
  const done = orders.find(order => order.id === submitted)
  const unavailable = cart.some(line => !menu.find(dish => dish.id === line.id)?.available)
  const orderingPaused = settings.orderingPaused
  return <section className="wrap section checkout-page">
    <div className="eyebrow">Guest checkout · Demo</div><h1>{done ? 'Order received' : 'Pickup checkout'}</h1>
    {done ? <div className="panel narrow"><p role="status">Demo order #{done.id} is in the kitchen dashboard. {done.slot}.</p>
      <p>Pickup is simulated. No payment was taken.</p><Link className="btn green" href="/account">Track demo order</Link></div>
      : !ready ? <p role="status">Loading your bag…</p>
      : !cart.length ? <><p>Your bag is empty.</p><Link href="/menu" className="btn green">Explore menu</Link></>
      : <form className="checkout-layout" onSubmit={async event => {
        event.preventDefault()
        if (submitting.current) return
        submitting.current = true
        const data = new FormData(event.currentTarget)
        try {
          const id = await checkout(String(data.get('name')), String(data.get('slot')), String(data.get('instruction')))
          setSubmitted(id)
          setError(!id)
        } finally {
          submitting.current = false
        }
      }}>
        <div className="panel form checkout-summary">
          <div className="between"><h2>Your order</h2><button type="button" className="under" onClick={() => setBag(true)}>Edit bag</button></div>
          {cart.map(line => <div className="between" key={lineKey(line)}><div>{line.qty} × <LineSummary line={line} /></div>
            <strong>{money(line.qty * unitPrice(line, menu))}</strong></div>)}
          <div className="between subtotal"><strong>Total (NZD)</strong><strong>{money(cartTotal(cart, menu))}</strong></div>
        </div>
        <div className="panel form checkout-details">
          <h2>Pickup details</h2>
          <label>Sample pickup name<select name="name" defaultValue={settings.profile}>{pickupNames.map(name => <option key={name}>{name}</option>)}</select></label>
          <label>Pickup time<select name="slot">{pickupTimes.map(slot => <option key={slot}>{slot}</option>)}</select></label>
          <label>Kitchen instructions<select name="instruction">{instructions.map(instruction => <option key={instruction}>{instruction}</option>)}</select></label>
          <p className="muted">Sample details stay in this browser. No order or payment is sent.</p>
          {orderingPaused ? <p role="alert">Online ordering is temporarily paused. Please try again later.</p>
            : (unavailable || error) && <p role="alert">Check your bag and remove any unavailable items before continuing.</p>}
          <button className="btn green" disabled={unavailable || orderingPaused}>Place demo order <ArrowRight size={17} /></button>
        </div>
      </form>}
  </section>
}

