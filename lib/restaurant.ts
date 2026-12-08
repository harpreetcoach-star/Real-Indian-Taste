export const restaurant = {
  name: 'Real Indian Taste',
  url: 'https://realindiantaste.co.nz/',
  region: 'Nawton, Hamilton',
  street: '44 Avalon Drive',
  postcode: '3200',
  phone: '+64 7 847 1234',
  hours: 'Daily · 10 am–8 pm',
  listing: 'https://www.findglocal.com/NZ/Hamilton/100275731680718/Real-Indian-Taste-Sweets-and-Takeaway',
  notice: 'Client demonstration. Pickup orders are simulated. Food photography is illustrative.',
}

export type Dish = {
  id: string
  name: string
  category: string
  desc: string
  price: number
  vegetarian: boolean
  dietary?: string[]
  image?: string
  available: boolean
  demoPrice?: boolean
}

export const dishes: Dish[] = [
  { id: 'biriyani', name: 'Chicken Biriyani', category: 'Biriyani', desc: 'Chicken and aromatic spiced rice.', price: 19, vegetarian: false, image: '/menu-chicken-biriyani.webp', available: true },
  { id: 'veg-biriyani', name: 'Vegetable Biriyani', category: 'Biriyani', desc: 'Aromatic rice with vegetables and spices.', price: 17.5, vegetarian: true, image: '/menu-vegetable-biriyani.webp', available: true },
  { id: 'bhature', name: 'Channa Bhature', category: 'Street food', desc: 'Spiced chickpeas with fluffy fried bread.', price: 12.99, vegetarian: true, image: '/menu-channa-bhature.webp', available: true },
  { id: 'chaat', name: 'Chaat Papdi Aloo Chaat', category: 'Street food', desc: 'Crisp papdi, potato and tangy chutney.', price: 10.99, vegetarian: true, image: '/menu-papdi-chaat.webp', available: true },
  { id: 'butter', name: 'Butter Chicken', category: 'Curries', desc: 'Tandoori chicken in a tomato, butter and fenugreek sauce.', price: 24.5, vegetarian: false, image: '/butter.webp', available: true, demoPrice: true },
  { id: 'tikka', name: 'Chicken Tikka', category: 'Tandoor', desc: 'Charred chicken with warming spices and lime.', price: 22, vegetarian: false, image: '/tikka.webp', available: true, demoPrice: true },
  { id: 'paneer', name: 'Palak Paneer', category: 'Curries', desc: 'Soft paneer nestled in spiced spinach.', price: 21.5, vegetarian: true, image: '/paneer.webp', available: true, demoPrice: true },
  { id: 'naan', name: 'Garlic Naan', category: 'Breads', desc: 'Tandoor bread brushed with garlic butter.', price: 5.5, vegetarian: true, image: '/naan.webp', available: true, demoPrice: true },
  { id: 'veg-samosa', name: 'Vegetable Samosa', category: 'Snacks', desc: 'Crisp pastry with a spiced vegetable filling.', price: 3, vegetarian: true, image: '/menu-vegetable-samosa.webp', available: true, demoPrice: true },
  { id: 'bread-pakoda', name: 'Bread Pakoda', category: 'Snacks', desc: 'Golden fried bread filled with spiced potato and peas.', price: 4, vegetarian: true, image: '/menu-bread-pakoda.webp', available: true, demoPrice: true },
  { id: 'pani-puri', name: 'Pani Puri', category: 'Snacks', desc: 'Crisp puri shells with potato and tangy spiced water.', price: 10.99, vegetarian: true, image: '/menu-pani-puri.webp', available: true, demoPrice: true },
  { id: 'chana-samosa', name: 'Chana Samosa', category: 'Starters', desc: 'Crisp samosas with chickpea masala and chutney.', price: 11.99, vegetarian: true, image: '/menu-chana-samosa.webp', available: true, demoPrice: true },
  { id: 'aloo-tikki', name: 'Aloo Tikki', category: 'Starters', desc: 'Golden potato patties served with chickpea masala.', price: 12.99, vegetarian: true, image: '/menu-aloo-tikki.webp', available: true, demoPrice: true },
  { id: 'chilli-chicken', name: 'Chilli Chicken', category: 'Starters', desc: 'Indo-Chinese chicken tossed with chilli and capsicum.', price: 23.99, vegetarian: false, image: '/menu-chilli-chicken.webp', available: true, demoPrice: true },
  { id: 'paneer-kulcha', name: 'Paneer Kulcha', category: 'Breads', desc: 'Soft flatbread filled with paneer.', price: 21.99, vegetarian: true, image: '/menu-paneer-kulcha.webp', available: true, demoPrice: true },
  { id: 'punjabi-thali', name: 'Punjabi Thali', category: 'Thali', desc: 'Two vegetarian curries with roti and rice in this pickup preview.', price: 20.99, vegetarian: true, image: '/menu-punjabi-thali.webp', available: true, demoPrice: true },
]

export const extras = [{ name: 'Basmati rice', price: 4 }, { name: 'Raita', price: 3 }]
export const pickupTimes = ['As soon as possible', '12:30 pm', '1:00 pm', '5:30 pm', '6:00 pm', '6:30 pm', '7:00 pm']
export const pickupNames = ['Guest', 'Alex', 'Jamie', 'Sam']
export const instructions = ['No extra instructions', 'Pack separately', 'Include cutlery', 'Skip cutlery']
export const stages = ['Received', 'Preparing', 'Ready', 'Completed', 'Cancelled'] as const
export type Status = typeof stages[number]
export type Line = { id: string; spice: string; qty: number; extras: string[] }
export const defaultSpice = (dish: Dish) => dish.category === 'Breads' ? 'Classic' : 'Medium'
export type OrderedLine = Line & { name: string; unitPrice: number }
export type Order = {
  id: string
  lines: OrderedLine[]
  status: Status
  name: string
  slot: string
  instruction: string
  created: string
  mine: boolean
  minutes?: number
}
export const lineKey = (line: Line) => JSON.stringify([line.id, line.spice, line.extras])
export const unitPrice = (line: Line, menu: Dish[]) =>
  (menu.find(dish => dish.id === line.id)?.price ?? 0) +
  extras.filter(extra => line.extras.includes(extra.name)).reduce((sum, extra) => sum + extra.price, 0)
export const cartTotal = (lines: Line[], menu: Dish[]) =>
  lines.reduce((sum, line) => sum + line.qty * unitPrice(line, menu), 0)
export const orderTotal = (order: Order) =>
  order.lines.reduce((sum, line) => sum + line.unitPrice * line.qty, 0)
export const money = (amount: number) => new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD' }).format(amount)
export const todayNZ = (date: Date) => new Intl.DateTimeFormat('en-NZ', { timeZone: 'Pacific/Auckland' }).format(date)

export const samples: Order[] = ['biriyani', 'paneer', 'tikka'].map((id, index) => {
  const dish = dishes.find(item => item.id === id)!
  return {
    id: String(101 + index), lines: [{ id, name: dish.name, unitPrice: dish.price, spice: 'Medium', qty: 1, extras: [] }],
    status: stages[index], name: pickupNames[index + 1], slot: '6:30 pm', instruction: instructions[index],
    created: '2026-01-01T06:00:00.000Z', mine: index === 0,
  }
})

