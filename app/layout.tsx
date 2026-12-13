import type { Metadata, Viewport } from 'next'
import { Instrument_Sans, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from '@/components/theme-provider'
import { PageTransition } from '@/components/page-transition'
import { ViewTransitionNoiseFilter } from '@/components/view-transition-noise-filter'
import { AskMark } from '@/components/ask-mark'
import { CommandMenu } from '@/components/command-menu'
import { KeyboardShortcuts } from '@/components/keyboard-shortcuts'
import { SiteHeader } from '@/components/site-header'
import { SongPlayer } from '@/components/song-player'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import './globals.css'

const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-instrument-sans', display: 'swap' })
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

export const viewport: Viewport = {
  colorScheme: 'light dark',
  // Android Chrome shrinks the page when the keyboard opens, so fixed panels stay above it.
  interactiveWidget: 'resizes-content',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fcf4e7' },
    { media: '(prefers-color-scheme: dark)', color: '#13100c' },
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
      className={`${sans.variable} ${mono.variable} bg-background`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="flex min-h-svh flex-col font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <TooltipProvider delayDuration={400} skipDelayDuration={200}>
            <ViewTransitionNoiseFilter />
            <SiteHeader />
            <PageTransition>{children}</PageTransition>
            <CommandMenu />
            <KeyboardShortcuts />
            <AskMark />
            <SongPlayer />
            <Toaster position="top-center" />
          </TooltipProvider>
        </ThemeProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
