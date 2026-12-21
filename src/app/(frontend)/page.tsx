import type { Metadata } from 'next'
import Link from 'next/link'
import { BeforeAfter } from '@/components/BeforeAfter'
import { Button } from '@/components/Button'
import { Container } from '@/components/Container'
import { MediaImage } from '@/components/MediaImage'
import { PieceCard } from '@/components/PieceCard'
import { ProjectCard } from '@/components/ProjectCard'
import { SectionHeading } from '@/components/SectionHeading'
import { EVENTS } from '@/lib/analytics'
import {
  asMedia,
  asMediaList,
  getHomepage,
  getPieces,
  getProjects,
  getSeoSettings,
  getSiteSettings,
  getTestimonials,
} from '@/lib/data'
import { buildMetadata } from '@/lib/seo'
import type { Project } from '@/payload-types'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const [seo, s, home] = await Promise.all([getSeoSettings(), getSiteSettings(), getHomepage()])
  return buildMetadata({
    title: `${seo.homeTitle || 'Furniture Restoration & Refinishing in Saint Paul, MN'} | ${s.businessName}`,
    absoluteTitle: true,
    description: seo.homeDescription,
    path: '/',
    image: home.heroImage,
  })
}

export default async function HomePage() {
  const [home, s, featuredProjects, allProjects, pieces, testimonials] = await Promise.all([
    getHomepage(),
    getSiteSettings(),
    getProjects({ featuredOnly: true, limit: 7 }),
    getProjects({ limit: 7 }),
    getPieces({ limit: 24 }),
    getTestimonials(),
  ])

  const chosen =
    (home.featuredProject && typeof home.featuredProject === 'object'
      ? (home.featuredProject as Project)
      : null) ??
    featuredProjects[0] ??
    allProjects[0] ??
    null
  const transformations = (featuredProjects.length ? featuredProjects : allProjects)
    .filter((p) => p.id !== chosen?.id)
    .slice(0, 6)
  const available = pieces.filter((p) => p.status !== 'sold')
  const showcase = (
    available.filter((p) => p.featured).length ? available.filter((p) => p.featured) : available
  ).slice(0, 6)
  const heroImage = asMedia(home.heroImage) ?? asMediaList(chosen?.afterImages)[0] ?? null

  return (
    <>
      {/* HERO */}
      <section className="pt-8 sm:pt-14">
        <Container
          size="wide"
          className="grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14"
        >
          <div className="lg:py-6">
            <p className="eyebrow mb-5">
              {s.city}, {s.state} · Furniture restoration
            </p>
            <h1 className="text-[2.9rem] leading-[1.02] sm:text-7xl lg:text-[5.2rem]">
              {home.heroHeadline}
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">{home.heroText}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button href="/available-pieces">{home.heroSecondaryLabel}</Button>
              <Button href="/request-a-quote" variant="secondary" track={EVENTS.quoteClick}>
                {home.heroPrimaryLabel}
              </Button>
            </div>
          </div>
          <div className="relative aspect-[5/4] overflow-hidden bg-linen/40 sm:aspect-[4/3] lg:aspect-auto lg:h-[min(78svh,720px)]">
            <MediaImage
              media={heroImage}
              fill
              size="large"
              priority
              sizes="(min-width: 1024px) 58vw, 100vw"
              placeholderLabel="Hero photo — add your best finished piece"
            />
          </div>
        </Container>
      </section>

      {/* AVAILABLE NOW — selling in-stock pieces is the site's first priority */}
      <section className="mt-24 sm:mt-36" aria-labelledby="available-heading">
        <Container size="wide">
          <div className="mb-10 flex items-end justify-between gap-6">
            <SectionHeading
              eyebrow="Available now"
              title="Restored & ready for a new home"
              id="available-heading"
            />
            <Link
              href="/available-pieces"
              className="hidden shrink-0 underline decoration-charcoal/30 underline-offset-[6px] hover:decoration-walnut sm:inline"
            >
              All pieces
            </Link>
          </div>
          {showcase.length > 0 ? (
            <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {showcase.map((p, i) => (
                <div key={p.id} className={i >= 3 ? 'hidden sm:block' : undefined}>
                  <PieceCard piece={p} />
                </div>
              ))}
            </div>
          ) : (
            <p className="max-w-xl text-lg text-muted">
              Everything has found a home for now. New pieces are on the way —{' '}
              <Link href="/portfolio" className="underline underline-offset-4">
                see past work
              </Link>{' '}
              in the meantime.
            </p>
          )}
        </Container>
      </section>

      {/* FEATURED BEFORE / AFTER */}
      {chosen && (
        <section className="mt-24 sm:mt-36" aria-labelledby="ba-heading">
          <Container size="default">
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading eyebrow="Before & after" title={chosen.title} id="ba-heading" />
              <Link
                href={`/portfolio/${chosen.slug}`}
                className="shrink-0 text-[0.95rem] underline decoration-charcoal/30 underline-offset-[6px] hover:decoration-walnut"
              >
                See the full project
              </Link>
            </div>
            <BeforeAfter
              before={asMediaList(chosen.beforeImages)[0] ?? null}
              after={asMediaList(chosen.afterImages)[0] ?? null}
              label={chosen.title}
              sizes="(min-width: 1152px) 1100px, 100vw"
            />
          </Container>
        </section>
      )}

      {/* TWO PATHS */}
      <section className="mt-24 sm:mt-36" aria-label="Two ways to work together">
        <Container size="wide">
          <div className="grid gap-px border-y border-rule bg-rule sm:grid-cols-2">
            {[
              {
                h: home.shopHeading,
                t: home.shopText,
                img: asMedia(home.shopImage),
                href: '/available-pieces',
                cta: 'Available Pieces',
              },
              {
                h: home.restoreHeading,
                t: home.restoreText,
                img: asMedia(home.restoreImage),
                href: '/request-a-quote',
                cta: 'Request a Quote',
                track: EVENTS.quoteClick,
              },
            ].map((p) => (
              <div key={p.href} className="flex flex-col bg-ivory">
                {p.img && (
                  <div className="relative aspect-[3/2] overflow-hidden">
                    <MediaImage
                      media={p.img}
                      fill
                      size="medium"
                      sizes="(min-width: 640px) 50vw, 100vw"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col py-10 sm:px-10 sm:py-14 lg:px-14">
                  <h2 className="text-[2rem] leading-tight sm:text-[2.6rem]">{p.h}</h2>
                  <p className="mt-4 max-w-md flex-1 leading-relaxed text-muted">{p.t}</p>
                  <div className="mt-8">
                    <Button href={p.href} variant="secondary" track={p.track}>
                      {p.cta}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* SELECTED TRANSFORMATIONS */}
      {transformations.length > 0 && (
        <section className="mt-24 sm:mt-36" aria-labelledby="transformations-heading">
          <Container size="wide">
            <div className="mb-10 flex items-end justify-between gap-6">
              <SectionHeading
                eyebrow="Portfolio"
                title="Selected transformations"
                id="transformations-heading"
              />
              <Link
                href="/portfolio"
                className="hidden shrink-0 underline decoration-charcoal/30 underline-offset-[6px] hover:decoration-walnut sm:inline"
              >
                View all work
              </Link>
            </div>
            <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {transformations.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
            <Link
              href="/portfolio"
              className="mt-10 inline-block underline decoration-charcoal/30 underline-offset-[6px] sm:hidden"
            >
              View all work
            </Link>
          </Container>
        </section>
      )}

      {/* PROCESS */}
      <section className="mt-24 sm:mt-36" aria-labelledby="process-heading">
        <Container size="wide" className="border-t border-rule pt-14">
          <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
            <SectionHeading
              eyebrow="How it works"
              title="Simple, from the first photo."
              id="process-heading"
            />
            <ol className="grid gap-10 sm:grid-cols-2">
              {home.process.map((step, i) => (
                <li key={i} className="border-t border-charcoal/80 pt-5">
                  <p className="font-serif text-xl text-walnut">{String(i + 1).padStart(2, '0')}</p>
                  <h3 className="mt-2 text-[1.6rem] leading-tight">{step.title}</h3>
                  {step.text && <p className="mt-2 leading-relaxed text-muted">{step.text}</p>}
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      {/* TESTIMONIALS — only real, published, permission-confirmed quotes */}
      {testimonials.length > 0 && (
        <section className="mt-24 sm:mt-36" aria-labelledby="kind-words">
          <Container>
            <h2 id="kind-words" className="sr-only">
              Kind words
            </h2>
            <div className="grid gap-12 md:grid-cols-2">
              {testimonials.slice(0, 4).map((t) => (
                <figure key={t.id}>
                  <blockquote className="font-serif text-[1.7rem] leading-snug">
                    “{t.quote}”
                  </blockquote>
                  <figcaption className="mt-4 text-sm text-muted">
                    {t.name}
                    {t.context ? ` · ${t.context}` : ''}
                  </figcaption>
                </figure>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* TRADE */}
      <section className="mt-24 sm:mt-36" aria-labelledby="trade-heading">
        <Container size="wide">
          <div className="grid gap-10 bg-paper px-6 py-14 sm:px-12 sm:py-20 lg:grid-cols-[3fr_2fr] lg:items-end lg:px-16">
            <div>
              <p className="eyebrow mb-4">Trade</p>
              <h2 id="trade-heading" className="text-[2.2rem] leading-[1.08] sm:text-5xl">
                {home.tradeHeading}
              </h2>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{home.tradeText}</p>
            </div>
            <div className="lg:text-right">
              <Button href="/trade">Trade Inquiries</Button>
            </div>
          </div>
        </Container>
      </section>

      {/* ABOUT */}
      <section className="mt-24 sm:mt-36" aria-labelledby="about-heading">
        <Container className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="relative aspect-[4/5] overflow-hidden bg-linen/40">
            <MediaImage
              media={asMedia(home.aboutImage)}
              fill
              size="medium"
              sizes="(min-width: 768px) 45vw, 100vw"
              placeholderLabel="Photo of the maker or workshop"
            />
          </div>
          <div>
            <p className="eyebrow mb-4">The studio</p>
            <h2 id="about-heading" className="text-[2.2rem] leading-[1.08] sm:text-5xl">
              {home.aboutHeading}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">{home.aboutText}</p>
            <div className="mt-8">
              <Button href="/about" variant="text">
                More about the studio
              </Button>
            </div>
          </div>
        </Container>
      </section>

      {/* FINAL CTA */}
      <section className="mt-24 sm:mt-36" aria-labelledby="final-cta">
        <Container size="narrow" className="text-center">
          <h2 id="final-cta" className="text-[2.6rem] leading-[1.05] sm:text-6xl">
            {home.finalHeading}
          </h2>
          <p className="mt-5 text-lg text-muted">{home.finalText}</p>
          <div className="mt-8">
            <Button href="/request-a-quote" track={EVENTS.quoteClick}>
              Request a Quote
            </Button>
          </div>
        </Container>
      </section>
    </>
  )
}
