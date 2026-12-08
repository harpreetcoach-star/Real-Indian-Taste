'use client'

import { useEffect, useState } from 'react'
import { isOpen } from '@/lib/restaurant'

export function OpenStatus() {
  const [open, setOpen] = useState<boolean>()
  useEffect(() => {
    const update = () => setOpen(isOpen(new Date()))
    update()
    const interval = window.setInterval(update, 1000)
    return () => window.clearInterval(interval)
  }, [])

  return <span className="open-status"><span aria-hidden="true" className={open ? 'open-dot' : 'status-dot'} />{open === undefined ? 'Open daily' : open ? 'Open now' : 'Closed'}</span>
}

