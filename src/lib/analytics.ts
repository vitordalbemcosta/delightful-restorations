/**
 * Optional, free analytics. Nothing is sent unless analytics is configured:
 *  - GA4: set NEXT_PUBLIC_GA_MEASUREMENT_ID
 *  - Vercel Web Analytics: set NEXT_PUBLIC_VERCEL_ANALYTICS=1 (custom events need a paid plan;
 *    page views work on the free plan)
 */
type Props = Record<string, string | number | boolean | undefined>

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
    va?: (event: 'event', props: { name: string; data?: Props }) => void
  }
}

export const EVENTS = {
  quoteClick: 'request_quote_click',
  quoteSubmit: 'quote_submitted',
  marketplaceClick: 'marketplace_click',
  phoneClick: 'phone_click',
  emailClick: 'email_click',
  instagramClick: 'instagram_click',
} as const

export function trackEvent(name: string, props: Props = {}) {
  if (typeof window === 'undefined') return
  try {
    window.gtag?.('event', name, props)
    window.va?.('event', { name, data: props })
  } catch {
    /* analytics must never break the page */
  }
}
