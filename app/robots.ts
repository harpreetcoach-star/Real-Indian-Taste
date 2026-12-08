import type { MetadataRoute } from 'next'
import { indexable, restaurant } from '@/lib/restaurant'
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, ...(indexable && { sitemap: restaurant.url + '/sitemap.xml' }) }
}

