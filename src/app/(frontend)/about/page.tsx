import type { Metadata } from 'next'
import { Button } from '@/components/Button'
import { Container } from '@/components/Container'
import { JsonLd } from '@/components/JsonLd'
import { MediaImage } from '@/components/MediaImage'
import { RichText, hasRichText } from '@/components/RichText'
import { SectionHeading } from '@/components/SectionHeading'
import { asMedia, getPageText, getSiteSettings } from '@/lib/data'
import { breadcrumbJsonLd } from '@/lib/jsonld'
import { telHref } from '@/lib/format'
import { buildMetadata } from '@/lib/seo'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings()
  return buildMetadata({
    title: 'About the Studio',
    description: `${s.businessName} is an independent furniture restoration studio in ${s.city}, ${s.state}, restoring and rehoming well-made furniture.`,
    path: '/about',
  })
}

export default async function AboutPage() {
  const [t, s] = await Promise.all([getPageText(), getSiteSettings()])
  return (
    <>
      <Container
        size="default"
        className="grid gap-12 pt-8 sm:pt-14 md:grid-cols-[1fr_1fr] md:items-center md:gap-16"
      >
        <div>
          <SectionHeading
            as="h1"
            eyebrow={s.ownerName ? `Meet ${s.ownerName}` : 'About'}
            title={t.aboutHeading}
            intro={t.aboutIntro}
          />
          <div className="mt-10">
            {hasRichText(t.aboutBody) ? (
              <RichText data={t.aboutBody} />
            ) : (
              <p className="border-l-2 border-linen pl-4 text-[0.95rem] text-muted">
                [Placeholder] Your story goes here — how you got started, what draws you to old
                furniture and how you work. Edit it in the admin under Page text → About.
              </p>
            )}
          </div>
          {s.phone && (
            <p className="mt-8 text-[0.95rem] text-muted">
              Reach {s.ownerName ? s.ownerName.split(' ')[0] : 'me'} at{' '}
              <a href={telHref(s.phone)} className="text-charcoal underline underline-offset-4">
                {s.phone}
              </a>
              .
            </p>
          )}
        </div>
        <div className="relative aspect-[4/5] overflow-hidden bg-linen/40 md:aspect-auto md:h-[min(75svh,680px)]">
          <MediaImage
            media={asMedia(t.aboutImage)}
            fill
            size="large"
            priority
            sizes="(min-width: 768px) 45vw, 100vw"
            placeholderLabel="Photo of the maker or workshop"
          />
        </div>
      </Container>
      <Container size="narrow" className="mt-24 text-center">
        <h2 className="text-4xl">Have a piece worth saving?</h2>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Button href="/request-a-quote">Request a Quote</Button>
          <Button href="/portfolio" variant="secondary">
            See the work
          </Button>
        </div>
      </Container>
      <JsonLd
        data={breadcrumbJsonLd(s.siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'About', path: '/about' },
        ])}
      />
    </>
  )
}
