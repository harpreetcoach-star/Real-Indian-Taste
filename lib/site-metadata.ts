import type { Metadata } from 'next'
import { restaurant } from './restaurant'

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title, description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, locale: 'en_NZ', type: 'website', siteName: restaurant.name, images: [{ url: '/images/indian-spread.webp', alt: 'Illustrative Indian cuisine' }] },
  }
}

