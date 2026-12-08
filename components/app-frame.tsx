'use client'

import { usePathname } from 'next/navigation'
import { Header, Footer } from './shell'
import { Overlays } from './ordering'

export function AppFrame({ children }: { children: React.ReactNode }) {
  const isAdmin = usePathname() === '/admin'
  return <>
    <a className="skip" href="#main">Skip to content</a>
    {!isAdmin && <Header />}
    <main id="main" tabIndex={-1} className={isAdmin ? 'admin-main' : undefined}>{children}</main>
    {!isAdmin && <><Footer /><Overlays /></>}
  </>
}
