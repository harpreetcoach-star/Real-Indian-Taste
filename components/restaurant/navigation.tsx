'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, Phone, X } from 'lucide-react'
import { restaurant } from '@/lib/restaurant'

const links = [['/', 'Home'], ['/menu', 'Menu'], ['/catering', 'Catering'], ['/about', 'About'], ['/contact', 'Contact']]

export function Navigation() {
  const drawer = useRef<HTMLDialogElement>(null)
  const path = usePathname()
  const [hideOrder, setHideOrder] = useState(false)

  useEffect(() => {
    const visible = new Set<Element>()
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target)
        else visible.delete(entry.target)
      }
      setHideOrder(visible.size > 0)
    }, { rootMargin: '-72px 0px 0px' })
    document.querySelectorAll('.contact-call, .footer').forEach(element => observer.observe(element))
    return () => observer.disconnect()
  }, [path])
  const items = links.map(([href, label]) =>
    <Link key={href} href={href} aria-current={href === path ? 'page' : undefined} onClick={() => drawer.current?.close()}>{label}</Link>,
  )

  return <>
    <header className="site-header">
      <div className="wrap navrow">
        <Link href="/" className="brand"><span className="brand-mark" aria-hidden="true" /><span>Real Indian Taste<small>SWEETS & TAKEAWAY</small></span></Link>
        <nav className="desktop-nav" aria-label="Main navigation">{items}</nav>
        <button className="iconbutton hamburger" type="button" aria-label="Open navigation" aria-haspopup="dialog" onClick={() => drawer.current?.showModal()}><Menu size={23} /></button>
      </div>
    </header>
    <dialog ref={drawer} className="drawer" aria-labelledby="drawer-title">
      <div className="between"><h2 id="drawer-title">Navigation</h2><button className="iconbutton" aria-label="Close navigation" onClick={() => drawer.current?.close()}><X size={22} /></button></div>
      <nav aria-label="Mobile navigation">{items}</nav>
      <a href={restaurant.tel} className="btn green"><Phone size={16} /> Call to Order</a>
    </dialog>
    <a href={restaurant.tel} className="btn green order-call" data-obscured={hideOrder}><Phone size={16} aria-hidden="true" /> Call to Order</a>
  </>
}

