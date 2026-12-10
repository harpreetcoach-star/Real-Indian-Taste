import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Real Indian Taste',
    short_name: 'Real Indian Taste',
    start_url: '/',
    display: 'standalone',
    theme_color: '#163a30',
    background_color: '#f8f4eb',
    icons: [
      { src: '/peacock-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/peacock-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/peacock-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
