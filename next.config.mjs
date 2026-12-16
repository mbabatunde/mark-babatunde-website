// Sent with every response. Vercel already adds Strict-Transport-Security.
const securityHeaders = [
  // Don't let browsers guess a file's type, e.g. run an upload as a script.
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Send only the origin to other sites, never full paths.
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // No one may frame the site (clickjacking). The second line covers old browsers.
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  { key: 'X-Frame-Options', value: 'DENY' },
  // The site never needs these.
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  // View transitions need no flag since Next.js 16.3, and the old one is now rejected.
  poweredByHeader: false,
  images: {
    // Photos and covers are optimized (lib/image.ts): resized to the width they are
    // shown at and served as AVIF, else WebP. Only this site's own Blob store
    // may be fetched, so the optimizer can't be pointed at anyone else's images.
    remotePatterns: [new URL('https://hebbkx1anhila5yf.public.blob.vercel-storage.com/**')],
    // And, from public/, only the book and album covers.
    localPatterns: [{ pathname: '/covers/**', search: '' }],
    formats: ['image/avif', 'image/webp'],
    qualities: [75],
  },
  // Writing used to live at /blog; old links and search results still land.
  async redirects() {
    return [
      { source: '/blog', destination: '/writing', permanent: true },
      { source: '/blog/:slug', destination: '/writing/:slug', permanent: true },
    ]
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // Only markbabatunde.com belongs in search results. Unlisted versions
      // (scripts/site-version.sh) and every other host ask not to be indexed.
      {
        source: '/:path*',
        missing: [{ type: 'host', value: '(www\\.)?markbabatunde\\.com' }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ]
  },
}

export default nextConfig
