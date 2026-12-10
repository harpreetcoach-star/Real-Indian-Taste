export const restaurant = {
  name: 'Real Indian Taste — Sweets & Takeaway',
  url: 'https://www.realindiantaste.nz',
  street: '44 Avalon Drive',
  address: '44 Avalon Drive, Hamilton, New Zealand',
  phone: '07 847 1234',
  internationalPhone: '+64 7 847 1234',
  tel: 'tel:+6478471234',
  email: 'info.realindiantaste@gmail.com',
  hours: '10:00 am–8:30 pm',
  opens: '10:00',
  closes: '20:30',
  timezone: 'Pacific/Auckland',
}

export const directions = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(restaurant.address) + '&destination_place_id=ChIJmylS8nUjbW0Rmh14ANvR9vc'
export const mapEmbed = 'https://maps.google.com/maps?output=embed&q=' + encodeURIComponent(restaurant.name + ', ' + restaurant.address)
export const indexable = process.env.RESTAURANT_INDEXING === 'approved' && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production')

const clock = new Intl.DateTimeFormat('en-NZ', {
  timeZone: restaurant.timezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

export function isOpen(date: Date) {
  const parts = clock.formatToParts(date)
  const time = parts.find(part => part.type === 'hour')?.value + ':' + parts.find(part => part.type === 'minute')?.value
  return time >= restaurant.opens && time < restaurant.closes
}

