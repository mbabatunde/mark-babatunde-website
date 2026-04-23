import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from '@/components/theme-provider'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: 'Mark Babatunde',
    template: '%s | Mark Babatunde',
  },
  description: 'Software Engineer who loves exploring the interaction between design and development. Based in Atlanta.',
  metadataBase: new URL('https://markbabatunde.com'),
  icons: {
    icon: '/avatar.jpeg',
    shortcut: '/avatar.jpeg',
    apple: '/avatar.jpeg',
  },
  openGraph: {
    title: 'Mark Babatunde',
    description: 'Software Engineer who loves exploring the interaction between design and development. Based in Atlanta.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mark Babatunde',
    description: 'Software Engineer who loves exploring the interaction between design and development. Based in Atlanta.',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background" suppressHydrationWarning>
      <body className="font-sans antialiased min-h-screen">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
