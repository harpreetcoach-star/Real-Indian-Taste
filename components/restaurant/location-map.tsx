'use client'

import { useId, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { directions, mapEmbed } from '@/lib/restaurant'

export function LocationMap() {
  const [visible, setVisible] = useState(false)
  const mapId = useId()

  return <>
    <a className="btn outline" href={directions}>Get Directions <ArrowUpRight size={16} aria-hidden="true" /></a>
    <button className="btn outline" type="button" aria-expanded={visible} aria-controls={mapId}
      onClick={() => setVisible(!visible)}>{visible ? 'Hide Map' : 'Show Map'}</button>
    <div className="location-map" id={mapId} hidden={!visible}>
      {visible && <iframe title="Map of Real Indian Taste in Hamilton" src={mapEmbed} />}
    </div>
  </>
}

