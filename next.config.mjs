/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  images: { formats: ['image/avif', 'image/webp'] },
  async headers() {
    const indexable = process.env.RESTAURANT_INDEXING === 'approved' && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production')
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      ...(!indexable ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : []),
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
    ] }]
  },
}

export default nextConfig
