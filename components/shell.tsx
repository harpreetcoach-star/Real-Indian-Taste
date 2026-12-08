'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { ArrowRight, Menu, Phone, ShoppingBag, UserRound, X } from 'lucide-react'
import { useShop } from './store'
import { cartTotal, money, restaurant } from '@/lib/restaurant'

function Brand() {
  return <Link className="brand" href="/" aria-label={`${restaurant.name} home`}>
    <span className="brand-mark" aria-hidden="true" /><span>{restaurant.name}<small>NAWTON · HAMILTON</small></span>
  </Link>
}

const links = [['Menu', '/menu'], ['About', '/about'], ['Signature dishes', '/#gallery'], ['Visit', '/contact']]

export function Header() {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const { cart, setBag } = useShop()
  const count = cart.reduce((sum, line) => sum + line.qty, 0)
  return <header><div className="wrap navrow"><Brand />
    <nav aria-label="Main navigation" id="main-nav" className={open ? 'nav open' : 'nav'}>
      {links.map(([label, url]) => <Link key={url} aria-current={path === url ? 'page' : undefined} href={url} onClick={() => setOpen(false)}>{label}</Link>)}
    </nav>
    <div className="navtools">
      <Link className="iconbutton" href="/account" aria-label="Demo account" onClick={() => setOpen(false)}><UserRound size={19} /></Link>
      <button className="iconbutton bagicon" onClick={() => { setOpen(false); setBag(true) }} aria-label={`Shopping bag, ${count} items`}>
        <ShoppingBag size={19} />{count > 0 && <b>{count}</b>}
      </button>
      <Link className="btn outline headercta" href="/menu">Order online <ArrowRight size={16} /></Link>
      <button className="iconbutton hamb" aria-label="Toggle navigation" aria-controls="main-nav" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </div>
  </div></header>
}

export function Footer() {
  const path = usePathname()
  const { cart, menu, setBag } = useShop()
  const count = cart.reduce((sum, line) => sum + line.qty, 0)
  const showOrder = !['/checkout', '/admin'].includes(path)
  return <><footer><div className="wrap foot">
    <Brand /><nav aria-label="Footer"><Link href="/menu">Menu</Link><Link href="/contact">Visit</Link>
      <Link href="/account">Account</Link></nav>
    <div className="footnote"><p>{restaurant.notice}</p><Link href="/admin">Kitchen demo</Link></div>
  </div></footer>
    {path !== '/admin' && <div className="order-dock" aria-label="Call or order">
      <a className="iconbutton dock-phone" href={`tel:${restaurant.phone.replaceAll(' ', '')}`} aria-label={`Call ${restaurant.name} on ${restaurant.phone}`}>
        <Phone size={19} />
      </a>
      {showOrder && (count > 0 ? <button className="btn green dock-bag" onClick={() => setBag(true)}>
        <ShoppingBag size={17} /> <span>View bag · {count} {count === 1 ? 'item' : 'items'}</span> <strong>{money(cartTotal(cart, menu))}</strong>
      </button> : <Link className="btn gold-button dock-order" href={path === '/menu' ? '#menu-results' : '/menu'}>
        <ShoppingBag size={17} /> Order now <ArrowRight size={16} />
      </Link>)}
    </div>}
  </>
}

