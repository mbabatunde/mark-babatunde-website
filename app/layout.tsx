import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Inter_Tight } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from '@/components/theme-provider'
import { PageTransition } from '@/components/page-transition'
import { ViewTransitionNoiseFilter } from '@/components/view-transition-noise-filter'
import { DeferredOverlays } from '@/components/deferred-overlays'
import { KeyboardShortcuts } from '@/components/keyboard-shortcuts'
import { SiteHeader } from '@/components/site-header'
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/metadata'
import { TooltipProvider } from '@/components/ui/tooltip'
import './globals.css'

const sans = Geist({ subsets: ['latin'], variable: '--font-geist-sans', display: 'swap' })
// The name, page titles and section names: Inter cut tighter for headlines.
const display = Inter_Tight({ subsets: ['latin'], variable: '--font-inter-tight', display: 'swap' })
// Mono only sets small labels and key caps: let it load after first paint
// instead of holding text back on a slow connection.
const mono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap', preload: false })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon-32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/apple-icon.png',
  },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  // Android Chrome shrinks the page when the keyboard opens, so fixed panels stay above it.
  interactiveWidget: 'resizes-content',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6eee1' },
    { media: '(prefers-color-scheme: dark)', color: '#17120c' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${display.variable} ${mono.variable} bg-background`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="flex min-h-svh flex-col font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <TooltipProvider delayDuration={400} skipDelayDuration={200}>
            <ViewTransitionNoiseFilter />
            <SiteHeader />
            <PageTransition>{children}</PageTransition>
            <KeyboardShortcuts />
            {/* Ask Mark and the command menu load once the page is idle. */}
            <DeferredOverlays />
          </TooltipProvider>
        </ThemeProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
