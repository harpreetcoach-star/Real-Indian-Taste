'use client'

import { useState } from 'react'
import { mapEmbed } from '@/lib/restaurant'

export function LocationMap() {
  const [visible, setVisible] = useState(false)

  return visible
    ? <iframe className="location-map" title="Map of Real Indian Taste in Hamilton" loading="lazy" src={mapEmbed} />
    : <button className="btn map-button" onClick={() => setVisible(true)}>Show map</button>
}

