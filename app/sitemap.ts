import type { MetadataRoute } from 'next'
import { restaurant } from '@/lib/restaurant'
export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/menu', '/takeaway', '/indian-sweets', '/catering', '/about', '/contact'].map(path => ({ url: restaurant.url + path }))
}

