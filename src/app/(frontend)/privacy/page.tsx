import type { Metadata } from 'next'
import { Container } from '@/components/Container'
import { RichText, hasRichText } from '@/components/RichText'
import { getPageText, getSiteSettings } from '@/lib/data'
import { buildMetadata } from '@/lib/seo'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: 'Privacy',
    description: 'How information sent through this website is used.',
    path: '/privacy',
  })
}

export default async function PrivacyPage() {
  const [t, s] = await Promise.all([getPageText(), getSiteSettings()])
  return (
    <Container size="narrow" className="pt-12 sm:pt-20">
      <h1 className="mb-10 text-5xl">Privacy</h1>
      {hasRichText(t.privacyBody) ? (
        <RichText data={t.privacyBody} />
      ) : (
        <div className="prose-studio">
          <p>
            When you send a message or quote request, the details and photos you share are stored
            securely and used only to reply to you about your furniture. They are never sold or
            shared for marketing.
          </p>
          <p>
            Photos you send with a quote request are private. They are not published on this website
            unless you give permission later.
          </p>
          <p>
            {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ||
            process.env.NEXT_PUBLIC_VERCEL_ANALYTICS === '1'
              ? 'This site uses basic, privacy-conscious analytics to understand which pages are useful.'
              : 'This site does not use advertising trackers.'}
          </p>
          <p>
            To have your information deleted, just ask
            {s.email ? (
              <>
                {' '}
                at <a href={`mailto:${s.email}`}>{s.email}</a>
              </>
            ) : (
              ' through the contact page'
            )}
            .
          </p>
        </div>
      )}
    </Container>
  )
}
