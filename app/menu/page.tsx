import { DigitalMenu } from '@/components/menu/digital-menu'
import { menuSections } from '@/lib/menu-data'
import { restaurant } from '@/lib/restaurant'
import { pageMetadata } from '@/lib/site-metadata'

export const metadata = pageMetadata('Indian Takeaway Menu', 'Browse Indian curries, Punjabi street food, thalis and sweets with NZD prices. Call Real Indian Taste in Hamilton to order.', '/menu')

const menuUrl = restaurant.url + '/menu'
const menuSchema = {
  '@context': 'https://schema.org',
  '@type': 'Menu',
  '@id': menuUrl,
  name: 'Real Indian Taste menu',
  hasMenuSection: menuSections.map(section => ({
    '@type': 'MenuSection',
    name: section.name,
    url: menuUrl + '#' + section.id,
    hasMenuItem: section.items.filter(item => item.available).map(item => ({
      '@type': 'MenuItem',
      name: item.name,
      description: item.descriptionSuggested ? undefined : item.description,
      url: menuUrl + '#' + item.id,
      offers: (item.variants ?? [{ label: undefined, cents: item.cents }]).map(({ label, cents }) => ({
        '@type': 'Offer',
        name: label,
        price: (cents / 100).toFixed(2),
        priceCurrency: 'NZD',
      })),
    })),
  })),
}

export default function MenuPage() {
  return <div className="wrap section menu-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(menuSchema).replace(/</g, '\\u003c') }} />
    <DigitalMenu>
      <div className="menu-intro">
        <div><h1>Discover our menu.</h1><p>Indian curries, street food and sweets in Hamilton.</p></div><small>Prices in NZD</small>
      </div>
    </DigitalMenu>
  </div>
}

