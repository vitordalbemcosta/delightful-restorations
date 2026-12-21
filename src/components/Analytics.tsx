import { Analytics as VercelAnalytics } from '@vercel/analytics/next'
import Script from 'next/script'

/** Loads free analytics only when configured via environment variables. */
export function Analytics() {
  const ga = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID
  const vercel = process.env.NEXT_PUBLIC_VERCEL_ANALYTICS === '1'
  return (
    <>
      {vercel && <VercelAnalytics />}
      {ga && /^G-[A-Z0-9]+$/.test(ga) && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${ga}`}
            strategy="afterInteractive"
          />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${ga}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
    </>
  )
}
