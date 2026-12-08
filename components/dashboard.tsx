'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useShop } from './store'
import { DishList } from './menu'
import { Modal } from './ordering'
import { money, orderTotal, pickupNames, restaurant, stages, todayNZ, type Dish, type Order, type Status } from '@/lib/restaurant'

const statusLabel: Record<Status, string> = {
  Received: 'New orders', Preparing: 'Preparing', Ready: 'Ready for pickup', Completed: 'Completed', Cancelled: 'Cancelled',
}

function OrderSummary({ order }: { order: Order }) {
  return <>
    <div className="between"><span className="eyebrow">#{order.id}</span><span className="status" data-status={order.status}>{order.status === 'Ready' ? statusLabel.Ready : order.status}</span></div>
    <h3>{order.name}</h3>
    <p>Pickup · {order.slot}{order.minutes ? ` · ${order.minutes} min prep` : ''}</p>
    <ul className="ticket-lines">{order.lines.map((line, index) => <li key={index}>
      <span>{line.qty} × {line.name}<small>{[line.spice, ...line.extras].join(' · ')}</small></span>
      <strong>{money(line.qty * line.unitPrice)}</strong>
    </li>)}</ul>
    <p>Kitchen instructions · {order.instruction}</p>
    <div className="between subtotal"><strong>Total</strong><strong>{money(orderTotal(order))}</strong></div>
  </>
}

export function Account() {
  const { settings, updateSettings, orders, menu, favourites, add } = useShop()
  const [tab, setTab] = useState('Orders')
  const [message, setMessage] = useState('')
  const own = orders.filter(order => order.mine)
  const active = own.filter(order => ['Received', 'Preparing', 'Ready'].includes(order.status))
  const history = own.filter(order => order.status === 'Completed' || order.status === 'Cancelled')
  const saved = menu.filter(dish => favourites.includes(dish.id))
  function renderOrder(order: Order) {
    return <article key={order.id} className="panel">
      <OrderSummary order={order} /><button className="btn outline" onClick={async () => {
        setMessage(await add(order.lines) ? '' : 'Some items from this order are unavailable.')
      }}>Reorder</button>
    </article>
  }
  return <section className="wrap section account-page">
    <div className="eyebrow">Customer account · Demo</div><h1>Welcome, {settings.profile}.</h1>
    <p>Track pickups and save favourites on this browser.</p>
    <div className="filters">{['Orders', 'Favourites', 'Rewards', 'Profile'].map(item =>
      <button key={item} aria-pressed={tab === item} onClick={() => { setTab(item); setMessage('') }}>{item}</button>)}</div>
    {tab === 'Orders' && <>
      <h2>Track your pickup</h2>
      {message && <p role="status">{message}</p>}
      {active.length ? <div className="order-grid" aria-live="polite">{active.map(renderOrder)}</div>
        : <p>No active pickups. <Link href="/menu">Browse the menu</Link></p>}
      <h2 className="history-title">Order history</h2>
      {history.length ? <div className="order-grid">{history.map(renderOrder)}</div> : <p>Completed and cancelled orders will appear here.</p>}
    </>}
    {tab === 'Favourites' && (saved.length ? <DishList items={saved} /> : <p>Tap the heart beside any dish to save it here.</p>)}
    {tab === 'Rewards' && <div className="panel narrow">
      <h2>Loyalty preview</h2><p>{own.filter(order => order.status === 'Completed').length} completed demo pickups</p>
      <progress max={5} value={Math.min(5, own.filter(order => order.status === 'Completed').length)} aria-label="Demo progress towards five pickups" />
      <p>Sample milestone · Five pickups. Rewards have no cash value and are for demonstration only.</p>
    </div>}
    {tab === 'Profile' && <div className="panel form narrow"><h2>Sample profile</h2><label>Display name
      <select value={settings.profile} onChange={event => updateSettings({ profile: event.target.value })}>
        {pickupNames.map(name => <option key={name}>{name}</option>)}
      </select></label><p>Choose a sample name for this demo.</p></div>}
  </section>
}

function playChime(context: AudioContext) {
  const tone = context.createOscillator()
  const gain = context.createGain()
  tone.frequency.value = 740
  gain.gain.setValueAtTime(0.12, context.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.35)
  tone.connect(gain).connect(context.destination)
  tone.start()
  tone.stop(context.currentTime + 0.35)
}

function KitchenTicket({ order, print }: { order: Order; print: () => void }) {
  const { updateOrder } = useShop()
  const [minutes, setMinutes] = useState(20)
  return <article className="panel ticket">
    <OrderSummary order={order} />
    {order.status === 'Received' && <div className="form">
      <label>Preparation time<select value={minutes} onChange={event => setMinutes(Number(event.target.value))}>
        {[10, 15, 20, 30, 45, 60].map(time => <option key={time} value={time}>{time} minutes</option>)}
      </select></label>
      <div className="ticket-actions">
        <button className="btn green" onClick={() => updateOrder(order.id, 'Preparing', minutes)}>Accept order</button>
        <button className="btn outline" onClick={() => updateOrder(order.id, 'Cancelled')}>Reject</button>
      </div>
    </div>}
    {order.status === 'Preparing' && <button className="btn green" onClick={() => updateOrder(order.id, 'Ready')}>Mark ready</button>}
    {order.status === 'Ready' && <button className="btn green" onClick={() => updateOrder(order.id, 'Completed')}>Mark collected</button>}
    <button className="under" onClick={print}>Print preview</button>
  </article>
}

function MenuEditor({ dish, close }: { dish: Dish | null; close: () => void }) {
  const { updateDish, menu } = useShop()
  const categories = [...new Set(menu.map(item => item.category))]
  return <Modal title={dish ? 'Edit dish' : 'Add sample dish'} close={close}><div className="pad">
    <h2>{dish ? 'Edit dish' : 'Add sample dish'}</h2>
    <form className="form" onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const name = String(data.get('name')).trim()
      const desc = String(data.get('description')).trim()
      const price = Number(data.get('price'))
      if (!name || !desc || !Number.isFinite(price) || price < 0) return
      updateDish({
        id: dish?.id ?? crypto.randomUUID(), name, desc, price, category: String(data.get('category')),
        vegetarian: data.has('vegetarian'), available: dish?.available ?? true, image: dish?.image,
        demoPrice: !dish || dish.demoPrice || price !== dish.price,
      })
      close()
    }}>
      <label>Dish name<input name="name" required maxLength={70} defaultValue={dish?.name} /></label>
      <label>Description<textarea name="description" required maxLength={220} defaultValue={dish?.desc} /></label>
      <label>Category<select name="category" defaultValue={dish?.category}>{categories.map(category => <option key={category}>{category}</option>)}</select></label>
      <label>Price (NZD)<input name="price" type="number" min="0" max="999" step=".01" required defaultValue={dish?.price} /></label>
      <label className="switchrow">Vegetarian <input type="checkbox" name="vegetarian" defaultChecked={dish?.vegetarian} /></label>
      <button className="btn green">Save dish</button>
    </form>
  </div></Modal>
}

export function Admin() {
  const { orders, settings, menu, ready, storageAvailable, reset, updateDish, updateSettings } = useShop()
  const [tab, setTab] = useState('Orders')
  const [status, setStatus] = useState<Status>('Received')
  const [preview, setPreview] = useState<string | null>(null)
  const [edit, setEdit] = useState<Dish | null | undefined>(undefined)
  const [confirm, setConfirm] = useState(false)
  const [audioState, setAudioState] = useState('Enable sound in this tab to hear new orders.')
  const audio = useRef<AudioContext | null>(null)
  const seen = useRef<Set<string> | null>(null)
  const incoming = orders.filter(order => order.status === 'Received')
  const current = orders.find(order => order.id === preview)
  const [day, setDay] = useState('')
  useEffect(() => {
    const refresh = () => setDay(todayNZ(new Date()))
    refresh()
    const timer = window.setInterval(refresh, 60_000)
    return () => window.clearInterval(timer)
  }, [])
  const daily = orders.filter(order => day && todayNZ(new Date(order.created)) === day)
  const completed = daily.filter(order => order.status === 'Completed')
  useEffect(() => {
    if (!ready) return
    const ids = new Set(orders.map(order => order.id))
    const previous = seen.current
    if (previous && settings.sound && audio.current?.state === 'running' &&
      orders.some(order => order.status === 'Received' && !previous.has(order.id))) playChime(audio.current)
    seen.current = ids
  }, [orders, ready, settings.sound])
  useEffect(() => () => { void audio.current?.close() }, [])

  async function enableSound() {
    try {
      const context = audio.current ?? new AudioContext()
      audio.current = context
      await context.resume()
      playChime(context)
      updateSettings({ sound: true })
      setAudioState('Sound is enabled in this tab.')
    } catch {
      setAudioState('Sound could not be enabled in this browser.')
    }
  }

  return <section className="wrap section kitchen">
    <div className="between kitchen-heading"><div><div className="eyebrow">Restaurant workspace · Public demo</div>
      <h1>Kitchen dashboard</h1><p>{restaurant.name} · {restaurant.region}</p></div>
      <button className="btn outline" onClick={() => setConfirm(true)}>Reset demo</button>
    </div>
    {!storageAvailable && <p role="alert">Browser storage is unavailable. Changes will last until you reload this tab.</p>}
    <nav className="filters" aria-label="Kitchen dashboard">{['Orders', 'Menu management', 'Sales overview', 'Settings'].map(item =>
      <button key={item} aria-pressed={tab === item} onClick={() => setTab(item)}>{item}</button>)}</nav>
    {tab === 'Orders' && <>
      {settings.alerts && !!incoming.length && <p className="notice" role="status">{incoming.length} {incoming.length === 1 ? 'order' : 'orders'} awaiting acceptance</p>}
      <div className="filters status-tabs" aria-label="Order statuses">{stages.map(stage => <button key={stage}
        aria-pressed={status === stage} onClick={() => setStatus(stage)}>{statusLabel[stage]} <b>{orders.filter(order => order.status === stage).length}</b></button>)}</div>
      <div className="order-grid kitchen-orders">{orders.filter(order => order.status === status).map(order =>
        <KitchenTicket key={order.id} order={order} print={() => setPreview(order.id)} />)}</div>
      {!orders.some(order => order.status === status) && <p>No orders in this stage.</p>}
    </>}
    {tab === 'Menu management' && <div className="panel"><div className="between action-row"><h2>Pickup menu</h2>
      <button className="btn green" onClick={() => setEdit(null)}>Add sample dish</button></div>
      {menu.map(dish => <div className="switchrow menu-row" key={dish.id}>
        <span><strong>{dish.name}</strong><br />{dish.category} · {money(dish.price)}</span>
        <div className="ticket-actions"><label><input type="checkbox" checked={dish.available} aria-label={`${dish.name} available`}
          onChange={event => updateDish({ ...dish, available: event.target.checked })} /> Available</label>
          <button className="btn outline" onClick={() => setEdit(dish)} aria-label={`Edit ${dish.name}`}>Edit</button></div>
      </div>)}
    </div>}
    {tab === 'Sales overview' && <div className="panel"><h2>Today in Hamilton</h2><p>{day}</p>
      <div className="sales-grid"><div><strong>{daily.length}</strong>Demo orders</div><div><strong>{completed.length}</strong>Completed pickups</div>
        <div><strong>{money(completed.reduce((sum, order) => sum + orderTotal(order), 0))}</strong>Completed demo value</div></div>
      <p>Totals use the prices recorded at checkout.</p></div>}
    {tab === 'Settings' && <div className="order-grid">
      <div className="panel form"><h2>Opening hours</h2><p>Public listing · {restaurant.hours}</p>
        <label>Demo hours<select value={settings.hours} onChange={event => updateSettings({ hours: event.target.value })}>
          {[restaurant.hours, 'Daily · 12–8 pm', 'Closed today'].map(hours => <option key={hours}>{hours}</option>)}
        </select></label><p>Used in the customer contact preview.</p></div>
      <div className="panel form"><h2>Order notifications</h2>
        <label className="switchrow">Show incoming order count<input type="checkbox" checked={settings.alerts}
          onChange={event => updateSettings({ alerts: event.target.checked })} /></label>
        <p role="status">{audioState}</p>
        <div className="ticket-actions"><button className="btn green" onClick={() => void enableSound()}>{settings.sound ? 'Enable / test sound' : 'Enable sound'}</button>
          {settings.sound && <button className="btn outline" onClick={() => { updateSettings({ sound: false }); setAudioState('Sound is off.') }}>Mute</button>}</div>
      </div>
      <div className="panel"><h2>Future integrations</h2><ul><li>Point of sale (POS)</li><li>Automatic kitchen printing</li><li>SMS pickup updates</li></ul></div>
    </div>}
    {current && <Modal title="Kitchen print preview" close={() => setPreview(null)}><div className="pad print-ticket">
      <h2>Kitchen ticket</h2><OrderSummary order={current} />
      <button className="btn green no-print" onClick={() => window.print()}>Print ticket</button>
    </div></Modal>}
    {edit !== undefined && <MenuEditor dish={edit} close={() => setEdit(undefined)} />}
    {confirm && <Modal title="Reset demo" close={() => setConfirm(false)}><div className="pad">
      <h2>Reset demo?</h2><p>This clears demo orders, cart contents, favourites and settings across tabs on this browser.</p>
      <div className="ticket-actions"><button className="btn green" onClick={() => { reset(); setConfirm(false); setStatus('Received') }}>Reset sample data</button>
        <button className="btn outline" onClick={() => setConfirm(false)}>Keep changes</button></div>
    </div></Modal>}
  </section>
}

