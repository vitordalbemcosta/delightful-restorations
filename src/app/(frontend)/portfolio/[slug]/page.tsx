import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { BeforeAfter } from '@/components/BeforeAfter'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { Button } from '@/components/Button'
import { Container } from '@/components/Container'
import { JsonLd } from '@/components/JsonLd'
import { MediaImage } from '@/components/MediaImage'
import { ProjectCard } from '@/components/ProjectCard'
import { RichText } from '@/components/RichText'
import { furnitureTypeLabel } from '@/config/furniture'
import { EVENTS } from '@/lib/analytics'
import { asMediaList, getProject, getProjects, getSiteSettings } from '@/lib/data'
import { formatDate, lines } from '@/lib/format'
import { breadcrumbJsonLd } from '@/lib/jsonld'
import { buildMetadata } from '@/lib/seo'
import type { Piece } from '@/payload-types'

export const revalidate = 3600
export const dynamicParams = true

type Params = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const projects = await getProjects()
  return projects.filter((p) => p.slug).map((p) => ({ slug: p.slug as string }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const [project, s] = await Promise.all([getProject(slug), getSiteSettings()])
  if (!project) return { title: 'Not found', robots: { index: false } }
  return buildMetadata({
    title: project.seo?.metaTitle || `${project.title} — Before & After`,
    description:
      project.seo?.metaDescription ||
      project.summary ||
      `Before and after: ${project.title}, restored in ${s.city}, ${s.state}.`,
    path: `/portfolio/${project.slug}`,
    noIndex: Boolean(project.isDemo),
    image: project.seo?.socialImage || asMediaList(project.afterImages)[0],
    type: 'article',
  })
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params
  const [project, s, all] = await Promise.all([getProject(slug), getSiteSettings(), getProjects()])
  if (!project) notFound()

  const befores = asMediaList(project.beforeImages)
  const afters = asMediaList(project.afterImages)
  const gallery = asMediaList(project.gallery)
  const work = lines(project.workPerformed)
  const related = [
    ...all.filter(
      (p) => p.id !== project.id && p.furnitureType && p.furnitureType === project.furnitureType,
    ),
    ...all.filter((p) => p.id !== project.id && p.furnitureType !== project.furnitureType),
  ].slice(0, 3)
  const piece =
    project.relatedPiece && typeof project.relatedPiece === 'object'
      ? (project.relatedPiece as Piece)
      : null
  const facts: [string, string | null | undefined][] = [
    ['Furniture', furnitureTypeLabel(project.furnitureType)],
    ['Materials', project.materials],
    ['Finish', project.finish],
    ['Completed', formatDate(project.completionDate)],
  ]

  return (
    <article>
      <Container size="default" className="pt-8 sm:pt-12">
        <Breadcrumbs
          items={[
            { name: 'Home', path: '/' },
            { name: 'Portfolio', path: '/portfolio' },
            { name: project.title },
          ]}
        />
        <header className="mt-8 mb-10 max-w-3xl">
          <p className="eyebrow mb-4">Before & after</p>
          <h1 className="text-[2.5rem] leading-[1.05] sm:text-6xl">{project.title}</h1>
          {project.summary && (
            <p className="mt-5 text-lg leading-relaxed text-muted">{project.summary}</p>
          )}
        </header>
        <BeforeAfter
          before={befores[0] ?? null}
          after={afters[0] ?? null}
          label={project.title}
          priority
          sizes="(min-width: 1152px) 1100px, 100vw"
        />
      </Container>

      <Container size="default" className="mt-16 grid gap-12 md:grid-cols-[2fr_1fr] md:gap-16">
        <div>{project.story ? <RichText data={project.story} /> : null}</div>
        <aside className="space-y-10">
          {facts.some(([, v]) => v) && (
            <dl className="divide-y divide-rule border-y border-rule">
              {facts
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-3 py-3 text-[0.95rem]">
                    <dt className="text-muted">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
            </dl>
          )}
          {work.length > 0 && (
            <div>
              <h2 className="mb-3 text-2xl">Work performed</h2>
              <ul className="space-y-2 text-[0.95rem]">
                {work.map((w) => (
                  <li key={w} className="flex gap-3">
                    <span aria-hidden="true" className="text-walnut">
                      —
                    </span>
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {piece?.slug && (
            <p className="text-[0.95rem]">
              This piece is {piece.status === 'sold' ? 'sold' : 'for sale'}:{' '}
              <Link
                className="underline underline-offset-4"
                href={`/available-pieces/${piece.slug}`}
              >
                {piece.title}
              </Link>
            </p>
          )}
        </aside>
      </Container>

      {(befores.length > 1 || afters.length > 1 || gallery.length > 0) && (
        <Container size="wide" className="mt-20 space-y-16">
          {[
            { title: 'Before', imgs: befores },
            { title: 'After', imgs: afters },
            { title: 'In progress & details', imgs: gallery },
          ]
            .filter((g) => g.imgs.length > (g.title === 'In progress & details' ? 0 : 1))
            .map((g) => (
              <section key={g.title}>
                <h2 className="eyebrow mb-5 text-charcoal">{g.title}</h2>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {g.imgs.map((m) => (
                    <figure
                      key={m.id}
                      className="relative aspect-[4/5] overflow-hidden bg-linen/40"
                    >
                      <MediaImage
                        media={m}
                        fill
                        size="medium"
                        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                      />
                    </figure>
                  ))}
                </div>
              </section>
            ))}
        </Container>
      )}

      <Container size="narrow" className="mt-24 border-t border-rule pt-12 text-center">
        <h2 className="text-4xl">Have something similar?</h2>
        <p className="mt-3 text-muted">Send photos of your piece for a no-obligation estimate.</p>
        <div className="mt-6">
          <Button
            href={`/request-a-quote?ref=${encodeURIComponent(project.slug ?? '')}`}
            track={EVENTS.quoteClick}
          >
            Request a Quote
          </Button>
        </div>
      </Container>

      {related.length > 0 && (
        <Container size="wide" className="mt-24">
          <h2 className="mb-10 text-4xl">More transformations</h2>
          <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </Container>
      )}

      <JsonLd
        data={breadcrumbJsonLd(s.siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'Portfolio', path: '/portfolio' },
          { name: project.title, path: `/portfolio/${project.slug}` },
        ])}
      />
    </article>
  )
}
