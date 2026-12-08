'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import {
  defaultSpice, dishes, instructions, lineKey, pickupNames, pickupTimes, restaurant, samples, unitPrice,
  type Dish, type Line, type Order, type Status,
} from '@/lib/restaurant'

const storageKey = 'real-indian-taste:demo:v1'
const catalogue = new Map(dishes.map(dish => [dish.id, dish]))
const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const defaultHours = Object.fromEntries(weekdays.map(day => [day, {
  open: day === 'Sunday' ? '11:00' : '10:00',
  close: day === 'Sunday' ? '18:00' : '20:00',
  closed: false,
}]))
const initial = {
  cart: [] as Line[],
  orders: samples,
  menu: dishes,
  favourites: [] as string[],
  settings: {
    alerts: true, sound: false, hours: restaurant.hours, profile: 'Alex',
    hoursSchedule: defaultHours,
    holidayHours: { enabled: false, date: '', open: '10:00', close: '18:00', closed: false },
    temporaryClosure: { enabled: false, message: '', until: '' },
    orderingPaused: false,
  },
}
type Demo = typeof initial
type Store = Demo & {
  ready: boolean
  storageAvailable: boolean
  dish: Dish | null
  select: (dish: Dish | null) => void
  bag: boolean
  setBag: (open: boolean) => void
  add: (lines: Line[]) => Promise<boolean>
  quickAdd: (dish: Dish) => Promise<boolean>
  setCart: (update: (cart: Line[]) => Line[]) => void
  checkout: (name: string, slot: string, instruction: string) => Promise<string | null>
  updateOrder: (id: string, status: Status, minutes?: number) => void
  updateDish: (dish: Dish) => void
  removeDish: (id: string) => void
  toggleFavourite: (id: string) => void
  updateSettings: (settings: Partial<Demo['settings']>) => void
  reset: () => void
}
const Context = createContext<Store | null>(null)

function readDemo(): Demo | null {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return initial
    const data: Demo = JSON.parse(raw)
    if (!Array.isArray(data.cart) || !Array.isArray(data.orders) || !Array.isArray(data.menu)
      || !Array.isArray(data.favourites) || !data.settings) return initial
    const savedIds = new Set(data.menu.map(dish => dish.id))
    const saved = data.menu.map(dish => {
      const original = catalogue.get(dish.id)
      return !dish.image && original?.image && dish.name === original.name ? { ...dish, image: original.image } : dish
    })
    return {
      ...data,
      menu: [...saved, ...dishes.filter(dish => !savedIds.has(dish.id))],
      settings: {
        ...initial.settings,
        ...data.settings,
        hoursSchedule: { ...defaultHours, ...data.settings.hoursSchedule },
        holidayHours: { ...initial.settings.holidayHours, ...data.settings.holidayHours },
        temporaryClosure: { ...initial.settings.temporaryClosure, ...data.settings.temporaryClosure },
      },
    }
  } catch {
    return null
  }
}

const transitions: Record<Status, Status[]> = {
  Received: ['Preparing', 'Cancelled'],
  Preparing: ['Ready', 'Cancelled'],
  Ready: ['Completed', 'Cancelled'],
  Completed: [],
  Cancelled: [],
}

export function Provider({ children }: { children: ReactNode }) {
  const [demo, setDemo] = useState(initial)
  const [ready, setReady] = useState(false)
  const [storageAvailable, setStorageAvailable] = useState(true)
  const [dish, select] = useState<Dish | null>(null)
  const [bag, setBag] = useState(false)

  useEffect(() => {
    function sync() {
      const data = readDemo()
      if (data) setDemo(data)
      else setStorageAvailable(false)
    }
    function receive(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) sync()
    }
    window.addEventListener('storage', receive)
    const hydrate = window.setTimeout(() => {
      sync()
      setReady(true)
    }, 0)
    return () => {
      window.clearTimeout(hydrate)
      window.removeEventListener('storage', receive)
    }
  }, [])

  async function commit(update: (state: Demo) => Demo) {
    function write() {
      const current = storageAvailable ? readDemo() ?? demo : demo
      const next = update(current)
      if (next !== current && storageAvailable) {
        try {
          localStorage.setItem(storageKey, JSON.stringify(next))
        } catch {
          setStorageAvailable(false)
        }
      }
      setDemo(next)
    }

    if (storageAvailable && navigator.locks) await navigator.locks.request(storageKey, write)
    else write()
  }

  async function add(lines: Line[]) {
    let added = false
    await commit(state => {
      if (!lines.length || lines.some(line => !state.menu.find(item => item.id === line.id)?.available)) return state
      const cart = [...state.cart]
      for (const line of lines) {
        const index = cart.findIndex(item => lineKey(item) === lineKey(line))
        if (index < 0) cart.push({ id: line.id, spice: line.spice, extras: line.extras, qty: line.qty })
        else cart[index] = { ...cart[index], qty: Math.min(99, cart[index].qty + line.qty) }
      }
      added = true
      return { ...state, cart }
    })
    if (added) {
      select(null)
      setBag(true)
    }
    return added
  }

  async function checkout(name: string, slot: string, instruction: string) {
    if (!pickupNames.includes(name) || !pickupTimes.includes(slot) || !instructions.includes(instruction)) return null
    let id: string | null = null
    await commit(state => {
      if (state.settings.orderingPaused || !state.cart.length
        || state.cart.some(line => !state.menu.find(item => item.id === line.id)?.available)) return state
      id = crypto.randomUUID().slice(0, 8).toUpperCase()
      const order: Order = {
        id, name, slot, instruction, status: 'Received', mine: true, created: new Date().toISOString(),
        lines: state.cart.map(line => ({
          ...line, name: state.menu.find(item => item.id === line.id)!.name, unitPrice: unitPrice(line, state.menu),
        })),
      }
      return { ...state, cart: [], orders: [order, ...state.orders] }
    })
    return id
  }

  return <Context.Provider value={{
    ...demo, ready, storageAvailable, dish, select, bag, setBag, add, checkout,
    quickAdd: item => add([{ id: item.id, qty: 1, spice: defaultSpice(item), extras: [] }]),
    setCart: update => commit(state => ({ ...state, cart: update(state.cart) })),
    updateOrder: (id, status, minutes) => commit(state => ({
      ...state,
      orders: state.orders.map(order => order.id === id && transitions[order.status].includes(status)
        ? { ...order, status, minutes: minutes ?? order.minutes } : order),
    })),
    updateDish: item => commit(state => ({
      ...state,
      menu: state.menu.some(dish => dish.id === item.id)
        ? state.menu.map(dish => dish.id === item.id ? item : dish) : [...state.menu, item],
    })),
    removeDish: id => commit(state => ({
      ...state,
      menu: state.menu.filter(dish => dish.id !== id),
      favourites: state.favourites.filter(favourite => favourite !== id),
    })),
    toggleFavourite: id => commit(state => ({
      ...state,
      favourites: state.favourites.includes(id) ? state.favourites.filter(item => item !== id) : [...state.favourites, id],
    })),
    updateSettings: settings => commit(state => ({ ...state, settings: { ...state.settings, ...settings } })),
    reset: () => {
      void commit(() => initial)
      select(null)
      setBag(false)
    },
  }}>{children}</Context.Provider>
}

export function useShop() {
  const state = useContext(Context)
  if (!state) throw new Error('Missing demo context')
  return state
}

