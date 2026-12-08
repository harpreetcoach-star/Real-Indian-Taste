'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowUpRight, Bell, CalendarDays, Camera, ChartNoAxesColumn,
  ChefHat, ClipboardList, Clock3, ImagePlus, LayoutDashboard, Pause, Plus,
  RotateCcw, Search, Settings, Store, Tag, Utensils, Users, type LucideIcon,
  Trash2,
} from 'lucide-react'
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

const dietaryOptions = ['Vegetarian', 'Vegan', 'Gluten-free', 'Dairy-free']

function MenuEditor({ dish, close }: { dish: Dish | null; close: () => void }) {
  const { updateDish, menu } = useShop()
  const categories = [...new Set(menu.map(item => item.category))]
  const [image, setImage] = useState(dish?.image ?? '')
  const [dietary, setDietary] = useState(dish?.dietary ?? (dish?.vegetarian ? ['Vegetarian'] : []))
  const [imageError, setImageError] = useState('')
  return <Modal title={dish ? 'Edit dish' : 'Add sample dish'} close={close}><div className="pad">
    <div className="dish-form-heading"><div><span className="admin-kicker">Menu item</span><h2>{dish ? 'Edit dish' : 'Add dish'}</h2></div>
      <span className="demo-pill">DEMO</span></div>
    <form className="form dish-form" onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const name = String(data.get('name')).trim()
      const desc = String(data.get('description')).trim()
      const price = Number(data.get('price'))
      if (!name || !desc || !Number.isFinite(price) || price < 0) return
      updateDish({
        id: dish?.id ?? crypto.randomUUID(), name, desc, price, category: String(data.get('category')),
        vegetarian: dietary.includes('Vegetarian'), dietary, available: dish?.available ?? true, image: image || undefined,
        demoPrice: !dish || dish.demoPrice || price !== dish.price,
      })
      close()
    }}>
      <label>Dish name<input name="name" required maxLength={70} defaultValue={dish?.name} placeholder="e.g. Paneer tikka masala" /></label>
      <label>Description<textarea name="description" required maxLength={220} defaultValue={dish?.desc} placeholder="Describe the dish for your menu" /></label>
      <div className="dish-form-grid">
        <label>Category<select name="category" defaultValue={dish?.category ?? categories[0]}>{categories.map(category => <option key={category}>{category}</option>)}</select></label>
        <label>Price (NZD)<input name="price" type="number" min="0" max="999" step=".01" required defaultValue={dish?.price} placeholder="0.00" /></label>
      </div>
      <fieldset className="dietary-field"><legend>Dietary information</legend><div className="dietary-options">
        {dietaryOptions.map(option => <label key={option}><input type="checkbox" checked={dietary.includes(option)}
          onChange={event => setDietary(current => event.target.checked
            ? [...current, option] : current.filter(value => value !== option))} />{option}</label>)}
      </div></fieldset>
      <div className="image-editor">
        <div className="image-preview" role="img" aria-label={image ? `${dish?.name ?? 'Dish'} image preview` : 'Dish image preview'}
          style={image ? { backgroundImage: `url("${image}")` } : undefined}>
          {!image && <span><ImagePlus size={23} />Image preview</span>}
        </div>
        <div className="form">
          <label>Image URL<input type="text" inputMode="url" value={image.startsWith('data:') ? '' : image} onChange={event => { setImage(event.target.value); setImageError('') }}
            placeholder="https://example.com/dish.jpg" /></label>
          <label className="upload-image"><Camera size={16} /> Upload image<input type="file" accept="image/*" onChange={event => {
            const file = event.target.files?.[0]
            if (!file) return
            if (file.size > 2_000_000) {
              setImageError('Choose an image smaller than 2 MB.')
              return
            }
            const reader = new FileReader()
            reader.onload = () => {
              if (typeof reader.result === 'string') setImage(reader.result)
            }
            reader.onerror = () => setImageError('This image could not be read. Try another file.')
            reader.readAsDataURL(file)
          }} /></label>
          {imageError && <p className="field-error" role="alert">{imageError}</p>}
        </div>
      </div>
      <div className="dish-form-actions"><button type="button" className="btn outline" onClick={close}>Cancel</button>
        <button className="btn green"><Plus size={16} />Save dish</button></div>
    </form>
  </div></Modal>
}

const adminSections: { label: string; icon: LucideIcon }[] = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Orders', icon: ClipboardList },
  { label: 'Menu management', icon: Utensils },
  { label: 'Sales reports', icon: ChartNoAxesColumn },
  { label: 'Settings', icon: Settings },
]
const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function AdminNavigation({ selected, onSelect, count }: {
  selected: string; onSelect: (section: string) => void; count: number
}) {
  return <>
    <aside className="admin-sidebar" aria-label="Restaurant management">
      <Link className="admin-brand" href="/admin"><span className="admin-brand-mark"><ChefHat size={20} /></span>
        <span>Real Indian Taste<small>RESTAURANT ADMIN</small></span></Link>
      <div className="sidebar-label">WORKSPACE</div>
      <nav className="sidebar-nav" aria-label="Admin sections">{adminSections.map(({ label, icon: Icon }) =>
        <button type="button" key={label} aria-current={selected === label ? 'page' : undefined}
          onClick={() => onSelect(label)}><Icon size={18} /><span>{label === 'Orders' ? 'Live orders' : label}</span>
          {label === 'Orders' && count > 0 && <b className="nav-count">{count}</b>}</button>)}</nav>
      <div className="sidebar-bottom"><span className="demo-pill">DEMO MODE</span>
        <p>Changes stay in this browser.</p><Link href="/">← Back to storefront</Link></div>
    </aside>
    <nav className="admin-mobile-nav" aria-label="Admin sections">{adminSections.map(({ label, icon: Icon }) =>
      <button type="button" key={label} aria-current={selected === label ? 'page' : undefined}
        onClick={() => onSelect(label)}><Icon size={18} /><span>{label === 'Orders' ? 'Orders' : label === 'Menu management' ? 'Menu' : label === 'Sales reports' ? 'Reports' : label}</span>
      </button>)}</nav>
  </>
}

export function Admin() {
  const { orders, settings, menu, ready, storageAvailable, reset, updateDish, removeDish, updateSettings } = useShop()
  const [tab, setTab] = useState('Overview')
  const [status, setStatus] = useState<Status>('Received')
  const [preview, setPreview] = useState<string | null>(null)
  const [edit, setEdit] = useState<Dish | null | undefined>(undefined)
  const [selectedRemoval, setSelectedRemoval] = useState<Dish | null>(null)
  const [confirm, setConfirm] = useState(false)
  const [query, setQuery] = useState('')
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
  const allCompleted = orders.filter(order => order.status === 'Completed')
  const completedValue = allCompleted.reduce((sum, order) => sum + orderTotal(order), 0)
  const averageOrder = allCompleted.length ? completedValue / allCompleted.length : 0
  const listedDishes = menu.filter(dish => `${dish.name} ${dish.category}`.toLowerCase().includes(query.toLowerCase().trim()))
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

  function updateHours(dayName: string, patch: Partial<typeof settings.hoursSchedule[string]>) {
    updateSettings({ hoursSchedule: { ...settings.hoursSchedule, [dayName]: { ...settings.hoursSchedule[dayName], ...patch } } })
  }
  function chooseOrderStatus(next: Status) {
    setStatus(next)
    setTab('Orders')
  }
  function orderRows(items: Order[]) {
    return <div className="admin-table-wrap"><table className="admin-table">
      <thead><tr><th>Order</th><th>Customer</th><th>Pickup time</th><th>Items</th><th>Total</th><th>Status</th><th><span className="sr-only">Action</span></th></tr></thead>
      <tbody>{items.map(order => <tr key={order.id}>
        <td><strong>#{order.id}</strong></td><td>{order.name}</td><td>{order.slot}</td>
        <td>{order.lines.reduce((sum, line) => sum + line.qty, 0)} items</td><td>{money(orderTotal(order))}</td>
        <td><span className="status" data-status={order.status}>{order.status === 'Ready' ? 'Ready for pickup' : order.status}</span></td>
        <td><button className="table-action" onClick={() => { setTab('Orders'); setStatus(order.status); setPreview(order.id) }}>View</button></td>
      </tr>)}</tbody>
    </table></div>
  }

  return <div className="admin-app">
    <AdminNavigation selected={tab} onSelect={setTab} count={incoming.length} />
    <div className="admin-workspace">
      <header className="admin-topbar"><div><span className="admin-topbar-label">WORKSPACE</span><strong>{tab === 'Orders' ? 'Live orders' : tab}</strong></div>
        <div className="admin-topbar-tools"><span className="online-indicator"><i />Demo workspace</span>
          <span className="admin-avatar" aria-label="Demo manager">RT</span></div>
      </header>
      <section className="admin-content" aria-labelledby="admin-title">
        <div className="admin-page-heading"><div><p className="admin-kicker">{restaurant.name} <span>·</span> {restaurant.region}</p>
          <h1 id="admin-title">{tab === 'Orders' ? 'Live orders' : tab}</h1>
          <p className="admin-subtitle">{tab === 'Overview' ? 'Here’s what’s happening at your restaurant today.' :
            tab === 'Orders' ? 'Track incoming orders and keep the kitchen moving.' :
              tab === 'Menu management' ? 'Keep your dishes, prices and availability up to date.' :
                tab === 'Sales reports' ? 'A clear view of your demonstration sales activity.' : 'Manage availability and preferences for your demo workspace.'}</p>
        </div>
          {tab === 'Orders' && <button className="btn green" onClick={() => void enableSound()}><Bell size={16} />{settings.sound ? 'Test order sound' : 'Enable order sound'}</button>}
        </div>
        {!storageAvailable && <p className="storage-warning" role="alert">Browser storage is unavailable. Changes will last until you reload this tab.</p>}
        {settings.orderingPaused && <div className="admin-banner paused-banner"><Pause size={17} /><span><strong>Online ordering is paused.</strong> Customers cannot place new demo orders.</span>
          <button onClick={() => updateSettings({ orderingPaused: false })}>Resume ordering</button></div>}
        {settings.temporaryClosure.enabled && <div className="admin-banner closure-banner"><Store size={17} /><span><strong>Temporary closure active.</strong> {settings.temporaryClosure.message || 'The restaurant is marked closed.'}</span></div>}

        {tab === 'Overview' && <>
          <div className="metric-grid">
            <article className="metric-card"><div className="metric-label">Live orders <span className="metric-icon"><ClipboardList size={17} /></span></div>
              <strong>{orders.filter(order => ['Received', 'Preparing', 'Ready'].includes(order.status)).length}</strong>
              <p><span className="metric-trend"><ArrowUpRight size={14} /> Active now</span> across all stages</p></article>
            <article className="metric-card"><div className="metric-label">Awaiting acceptance <span className="metric-icon amber"><Clock3 size={17} /></span></div>
              <strong>{incoming.length}</strong><p>Orders need your attention</p></article>
            <article className="metric-card"><div className="metric-label">Sales today <span className="metric-icon"><ChartNoAxesColumn size={17} /></span></div>
              <strong>{money(completed.reduce((sum, order) => sum + orderTotal(order), 0))}</strong><p>{completed.length} completed demo pickups</p></article>
            <article className="metric-card"><div className="metric-label">Menu items <span className="metric-icon"><Utensils size={17} /></span></div>
              <strong>{menu.length}</strong><p>{menu.filter(item => item.available).length} currently available</p></article>
          </div>
          <div className="overview-grid">
            <section className="admin-card overview-orders"><div className="admin-card-heading"><div><h2>Recent orders</h2><p>Your latest demo activity</p></div>
              <button className="text-button" onClick={() => setTab('Orders')}>View all <ArrowUpRight size={15} /></button></div>
              {orders.length ? orderRows(orders.slice(0, 4)) : <p className="empty-state">New orders will appear here.</p>}
            </section>
            <section className="admin-card quick-status"><div className="admin-card-heading"><div><h2>Order status</h2><p>Live kitchen queue</p></div></div>
              {stages.slice(0, 4).map(stage => <button className="status-summary-row" key={stage} onClick={() => chooseOrderStatus(stage)}>
                <span className={`status-dot ${stage.toLowerCase()}`} /><span>{statusLabel[stage]}</span>
                <strong>{orders.filter(order => order.status === stage).length}</strong><ArrowUpRight size={14} /></button>)}
            </section>
          </div>
          <section className="preview-section"><div className="section-title"><div><p className="admin-kicker">COMING SOON</p><h2>More ways to grow</h2></div>
            <span className="demo-pill">DEMO PREVIEWS</span></div>
            <div className="preview-grid">
              <article className="preview-card"><span className="preview-icon"><Users size={19} /></span><span className="preview-tag">DEMO PREVIEW</span>
                <h3>Customer management</h3><p>See how guest profiles and repeat visits could fit into your workflow.</p><button disabled>Preview only <ArrowUpRight size={14} /></button></article>
              <article className="preview-card"><span className="preview-icon purple"><Tag size={19} /></span><span className="preview-tag">DEMO PREVIEW</span>
                <h3>Promotions</h3><p>Explore a sample space for offers, specials and seasonal campaigns.</p><button disabled>Preview only <ArrowUpRight size={14} /></button></article>
            </div>
          </section>
        </>}

        {tab === 'Orders' && <section className="admin-card orders-card">
          {settings.alerts && !!incoming.length && <p className="notice" role="status">{incoming.length} {incoming.length === 1 ? 'order' : 'orders'} awaiting acceptance</p>}
          <div className="admin-card-heading"><div><h2>Kitchen queue</h2><p>Choose a status to filter your orders.</p></div>
            <span className="queue-live"><i /> LIVE</span></div>
          <div className="filters status-tabs" aria-label="Order statuses">{stages.map(stage => <button key={stage}
            aria-pressed={status === stage} onClick={() => setStatus(stage)}>{statusLabel[stage]} <b>{orders.filter(order => order.status === stage).length}</b></button>)}</div>
          <div className="kitchen-orders">{orders.filter(order => order.status === status).map(order =>
            <KitchenTicket key={order.id} order={order} print={() => setPreview(order.id)} />)}</div>
          {!orders.some(order => order.status === status) && <p className="empty-state">No orders in this stage.</p>}
        </section>}

        {tab === 'Menu management' && <section className="admin-card menu-admin-card">
          <div className="admin-card-heading menu-admin-heading"><div><h2>Menu items <span className="heading-count">{menu.length}</span></h2>
            <p>Manage what customers see in the demo menu.</p></div><button className="btn green" onClick={() => setEdit(null)}><Plus size={17} />Add dish</button></div>
          <label className="admin-search"><Search size={17} /><input type="search" aria-label="Search menu items" placeholder="Search menu items" value={query} onChange={event => setQuery(event.target.value)} /></label>
          <div className="admin-table-wrap"><table className="admin-table menu-admin-table">
            <thead><tr><th>Dish</th><th>Category</th><th>Dietary</th><th>Price</th><th>Availability</th><th><span className="sr-only">Action</span></th></tr></thead>
            <tbody>{listedDishes.map(dish => <tr key={dish.id}>
              <td><div className="menu-item-cell"><span className="menu-admin-thumb" role={dish.image ? 'img' : undefined}
                aria-label={dish.image ? `${dish.name} thumbnail` : undefined}
                style={dish.image ? { backgroundImage: `url("${dish.image}")` } : undefined}>{!dish.image && dish.category.slice(0, 1)}</span>
                <span><strong>{dish.name}</strong><small>{dish.desc}</small></span></div></td>
              <td>{dish.category}</td><td><span className="dietary-label">{dish.dietary?.join(', ') || (dish.vegetarian ? 'Vegetarian' : 'Non-vegetarian')}</span></td>
              <td><strong>{money(dish.price)}</strong></td>
              <td><label className="availability-switch"><input type="checkbox" checked={dish.available} aria-label={`${dish.name} available`}
                onChange={event => updateDish({ ...dish, available: event.target.checked })} /><span><i /></span>
                <small>{dish.available ? 'Available' : 'Unavailable'}</small></label></td>
              <td><div className="menu-row-actions">
                <button className="table-action" onClick={() => setEdit(dish)} aria-label={`Edit ${dish.name}`}>Edit</button>
                <button className="table-action danger" onClick={() => setSelectedRemoval(dish)} aria-label={`Remove ${dish.name}`}><Trash2 size={14} />Remove</button>
              </div></td>
            </tr>)}</tbody>
          </table>{!listedDishes.length && <p className="empty-state">No dishes match your search.</p>}</div>
        </section>}

        {tab === 'Sales reports' && <>
          <div className="report-summary">
            <article className="metric-card"><div className="metric-label">Today&apos;s demo sales</div><strong>{money(completed.reduce((sum, order) => sum + orderTotal(order), 0))}</strong><p>{day || 'Today'} · completed orders only</p></article>
            <article className="metric-card"><div className="metric-label">Demo orders today</div><strong>{daily.length}</strong><p>All order statuses</p></article>
            <article className="metric-card"><div className="metric-label">Average completed order</div><strong>{money(averageOrder)}</strong><p>Based on {allCompleted.length} completed demo orders</p></article>
          </div>
          <section className="admin-card report-chart"><div className="admin-card-heading"><div><h2>Weekly sales activity</h2><p>Illustrative demo trend · not connected to a live POS</p></div><span className="report-period">Last 7 days</span></div>
            <div className="chart-area" role="img" aria-label="Illustrative demo sales trend for the last seven days">
              {[['Mon', 42], ['Tue', 57], ['Wed', 35], ['Thu', 68], ['Fri', 52], ['Sat', 86], ['Sun', 61]].map(([label, height]) =>
                <div className="chart-column" key={label}><span className="chart-bar" style={{ height: `${height}%` }} /><small>{label}</small></div>)}
            </div><p className="chart-caption">Illustrative only — actual demo order totals are shown above.</p>
          </section>
          <section className="admin-card report-orders"><div className="admin-card-heading"><div><h2>Completed orders</h2><p>Original checkout prices are preserved.</p></div></div>
            {orderRows(allCompleted)}</section>
        </>}

        {tab === 'Settings' && <div className="settings-layout">
          <section className="admin-card settings-hours"><div className="admin-card-heading"><div><h2>Opening hours</h2><p>Set a separate schedule for every day.</p></div><span className="settings-card-icon"><Clock3 size={18} /></span></div>
            <div className="hours-list">{weekdays.map(dayName => {
              const hours = settings.hoursSchedule[dayName]
              return <div className={`hours-row${hours.closed ? ' is-closed' : ''}`} key={dayName}>
                <strong>{dayName}</strong><label className="sr-only" htmlFor={`open-${dayName}`}>{dayName} opens</label>
                <input id={`open-${dayName}`} aria-label={`${dayName} opens`} type="time" value={hours.open} disabled={hours.closed}
                  onChange={event => updateHours(dayName, { open: event.target.value })} />
                <span className="hours-dash">to</span><label className="sr-only" htmlFor={`close-${dayName}`}>{dayName} closes</label>
                <input id={`close-${dayName}`} aria-label={`${dayName} closes`} type="time" value={hours.close} disabled={hours.closed}
                  onChange={event => updateHours(dayName, { close: event.target.value })} />
                <label className="closed-day"><input type="checkbox" aria-label={`${dayName} closed`} checked={hours.closed}
                  onChange={event => updateHours(dayName, { closed: event.target.checked })} /> Closed</label>
              </div>
            })}</div>
          </section>
          <div className="settings-side">
            <section className="admin-card settings-card"><div className="admin-card-heading"><div><h2>Holiday hours</h2><p>Override your regular schedule for a holiday.</p></div><CalendarDays size={18} /></div>
              <label className="setting-toggle"><span><strong>Set holiday hours</strong><small>Apply a one-day schedule override</small></span>
                <input type="checkbox" checked={settings.holidayHours.enabled} onChange={event => updateSettings({ holidayHours: { ...settings.holidayHours, enabled: event.target.checked } })} /></label>
              {settings.holidayHours.enabled && <div className="holiday-fields">
                <label>Holiday date<input type="date" value={settings.holidayHours.date} onChange={event => updateSettings({ holidayHours: { ...settings.holidayHours, date: event.target.value } })} /></label>
                <label className="closed-day"><input type="checkbox" checked={settings.holidayHours.closed} onChange={event => updateSettings({ holidayHours: { ...settings.holidayHours, closed: event.target.checked } })} /> Closed all day</label>
                {!settings.holidayHours.closed && <div className="holiday-time-row">
                  <label>Opens<input type="time" value={settings.holidayHours.open} onChange={event => updateSettings({ holidayHours: { ...settings.holidayHours, open: event.target.value } })} /></label>
                  <label>Closes<input type="time" value={settings.holidayHours.close} onChange={event => updateSettings({ holidayHours: { ...settings.holidayHours, close: event.target.value } })} /></label>
                </div>}
              </div>}
            </section>
            <section className="admin-card settings-card"><div className="admin-card-heading"><div><h2>Temporary closure</h2><p>Mark the restaurant closed for a short period.</p></div><Store size={18} /></div>
              <label className="setting-toggle"><span><strong>Enable temporary closure</strong><small>Pause service until you&apos;re ready</small></span>
                <input type="checkbox" checked={settings.temporaryClosure.enabled} onChange={event => updateSettings({ temporaryClosure: { ...settings.temporaryClosure, enabled: event.target.checked } })} /></label>
              {settings.temporaryClosure.enabled && <div className="form closure-fields">
                <label>Customer-facing note<input value={settings.temporaryClosure.message} maxLength={120} placeholder="e.g. Back at 5 pm"
                  onChange={event => updateSettings({ temporaryClosure: { ...settings.temporaryClosure, message: event.target.value } })} /></label>
                <label>Resume date and time<input type="datetime-local" value={settings.temporaryClosure.until}
                  onChange={event => updateSettings({ temporaryClosure: { ...settings.temporaryClosure, until: event.target.value } })} /></label>
              </div>}
            </section>
            <section className="admin-card settings-card ordering-setting"><div className="admin-card-heading"><div><h2>Online ordering</h2><p>Control whether new demo orders can be placed.</p></div><Pause size={18} /></div>
              <label className="setting-toggle"><span><strong>Pause online ordering</strong><small>Existing orders remain available in the kitchen.</small></span>
                <input type="checkbox" checked={settings.orderingPaused} onChange={event => updateSettings({ orderingPaused: event.target.checked })} /></label>
            </section>
            <section className="admin-card settings-card"><div className="admin-card-heading"><div><h2>Order notifications</h2><p>Choose how this workspace alerts you.</p></div><Bell size={18} /></div>
              <label className="setting-toggle"><span><strong>Show incoming order count</strong><small>Display a count in the navigation</small></span>
                <input type="checkbox" checked={settings.alerts} onChange={event => updateSettings({ alerts: event.target.checked })} /></label>
              <p className="sound-status" role="status">{audioState}</p>
              <div className="ticket-actions"><button className="btn green" onClick={() => void enableSound()}>{settings.sound ? 'Enable / test sound' : 'Enable sound'}</button>
                {settings.sound && <button className="btn outline" onClick={() => { updateSettings({ sound: false }); setAudioState('Sound is off.') }}>Mute</button>}</div>
            </section>
            <section className="admin-card reset-card"><div><h2>Reset demo data</h2><p>Clear demo orders, cart contents, favourites and settings from this browser.</p></div>
              <button className="btn danger-outline" onClick={() => setConfirm(true)}><RotateCcw size={15} />Reset demo</button></section>
          </div>
        </div>}
      </section>
    </div>
    {current && <Modal title="Kitchen print preview" close={() => setPreview(null)}><div className="pad print-ticket">
      <h2>Kitchen ticket</h2><OrderSummary order={current} />
      <button className="btn green no-print" onClick={() => window.print()}>Print ticket</button>
    </div></Modal>}
    {edit !== undefined && <MenuEditor dish={edit} close={() => setEdit(undefined)} />}
    {selectedRemoval && <Modal title="Remove dish" close={() => setSelectedRemoval(null)}><div className="pad">
      <h2>Remove dish?</h2>
      <p><strong>{selectedRemoval.name}</strong> will be removed from the demo menu. Existing order history keeps its recorded details.</p>
      <div className="ticket-actions"><button className="btn danger-outline" onClick={() => {
        removeDish(selectedRemoval.id)
        setSelectedRemoval(null)
      }}>Remove dish</button><button className="btn outline" onClick={() => setSelectedRemoval(null)}>Keep dish</button></div>
    </div></Modal>}
    {confirm && <Modal title="Reset demo" close={() => setConfirm(false)}><div className="pad">
      <h2>Reset demo?</h2><p>This clears demo orders, cart contents, favourites and settings across tabs on this browser.</p>
      <div className="ticket-actions"><button className="btn green" onClick={() => { reset(); setConfirm(false); setStatus('Received') }}>Reset sample data</button>
        <button className="btn outline" onClick={() => setConfirm(false)}>Keep changes</button></div>
    </div></Modal>}
  </div>
}

