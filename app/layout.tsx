import type { Metadata, Viewport } from 'next'
import { ViewTransition } from 'react'
import { Inter_Tight, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from '@/components/theme-provider'
import { Navigation } from '@/components/navigation'
import { ViewTransitionNoiseFilter } from '@/components/view-transition-noise-filter'
import './globals.css'

// Inter Tight stands in for Neue Montreal: a tight, neutral grotesk.
const sans = Inter_Tight({ subsets: ['latin'], variable: '--font-inter-tight' })
const mono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const metadata: Metadata = {
  title: {
    default: 'Mark Babatunde',
    template: '%s | Mark Babatunde',
  },
  description: 'Writing about software, design, and the web. Based in Atlanta.',
  metadataBase: new URL('https://markbabatunde.com'),
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon-32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/apple-icon.png',
  },
  openGraph: {
    title: 'Mark Babatunde',
    description: 'Writing about software, design, and the web. Based in Atlanta.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mark Babatunde',
    description: 'Writing about software, design, and the web. Based in Atlanta.',
  },
}

// Lets the mobile tab bar sit above the home indicator via safe-area insets.
export const viewport: Viewport = {
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable} bg-background`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="font-sans antialiased min-h-screen pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:pb-0">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <ViewTransitionNoiseFilter />
          <Navigation />
          <ViewTransition default="page-fade">
            {/* The glass bars mirror this on browsers without backdrop refraction. */}
            <div data-glass-source>{children}</div>
          </ViewTransition>
        </ThemeProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
