import type { Metadata, Viewport } from 'next'
import { Instrument_Serif, Inter } from 'next/font/google'
import type { ReactNode } from 'react'
import { Analytics } from '@/components/Analytics'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { JsonLd } from '@/components/JsonLd'
import { getSeoSettings, getServices, getSiteSettings } from '@/lib/data'
import { localBusinessJsonLd, websiteJsonLd } from '@/lib/jsonld'
import './globals.css'

const serif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
})
const sans = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })

export const viewport: Viewport = {
  themeColor: '#F5F1E8',
  width: 'device-width',
  initialScale: 1,
}

export async function generateMetadata(): Promise<Metadata> {
  const [s, seo] = await Promise.all([getSiteSettings(), getSeoSettings()])
  return {
    metadataBase: new URL(s.siteUrl),
    applicationName: s.businessName,
    title: { default: s.businessName, template: `%s | ${s.businessName}` },
    formatDetection: { telephone: false },
    ...(seo.googleVerification ? { verification: { google: seo.googleVerification } } : {}),
  }
}

export default async function FrontendLayout({ children }: { children: ReactNode }) {
  const [s, seo, services] = await Promise.all([getSiteSettings(), getSeoSettings(), getServices()])
  return (
    <html lang="en-US" className={`${serif.variable} ${sans.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <JsonLd
          data={[
            localBusinessJsonLd(s, services, seo.homeDescription ?? undefined),
            websiteJsonLd(s),
          ]}
        />
        <Analytics />
      </body>
    </html>
  )
}
