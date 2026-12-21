import Link from 'next/link'
import type { Project } from '../payload-types'
import { asMediaList } from '../lib/data'
import { furnitureTypeLabel } from '../config/furniture'
import { MediaImage } from './MediaImage'

type Props = {
  project: Project
  layout?: 'pair' | 'single'
  priority?: boolean
  headingLevel?: 'h2' | 'h3'
}

/** Portfolio card. "pair" shows a small before next to a large after. */
export function ProjectCard({ project, layout = 'pair', priority, headingLevel = 'h3' }: Props) {
  const before = asMediaList(project.beforeImages)[0]
  const after = asMediaList(project.afterImages)[0]
  const H = headingLevel
  return (
    <article className="group relative">
      {layout === 'pair' && before ? (
        <div className="grid grid-cols-[1fr_2fr] gap-2">
          <figure className="relative aspect-[3/4] overflow-hidden bg-linen/40">
            <MediaImage
              media={before}
              size="card"
              fill
              sizes="(min-width: 1024px) 15vw, 30vw"
              className="grayscale-[25%]"
            />
            <figcaption className="absolute bottom-2 left-2 bg-paper/90 px-2 py-0.5 text-[0.65rem] font-semibold tracking-[0.14em] uppercase">
              Before
            </figcaption>
          </figure>
          <figure className="relative aspect-[3/4] overflow-hidden bg-linen/40">
            <MediaImage
              media={after}
              size="card"
              fill
              priority={priority}
              sizes="(min-width: 1024px) 30vw, 60vw"
              className="transition-transform duration-700 group-hover:scale-[1.02]"
            />
            <figcaption className="absolute bottom-2 left-2 bg-charcoal px-2 py-0.5 text-[0.65rem] font-semibold tracking-[0.14em] text-paper uppercase">
              After
            </figcaption>
          </figure>
        </div>
      ) : (
        <div className="relative aspect-[4/5] overflow-hidden bg-linen/40">
          <MediaImage
            media={after}
            size="card"
            fill
            priority={priority}
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
            className="transition-transform duration-700 group-hover:scale-[1.02]"
          />
        </div>
      )}
      <div className="mt-4">
        {project.furnitureType && (
          <p className="eyebrow mb-1.5">{furnitureTypeLabel(project.furnitureType)}</p>
        )}
        <H className="text-[1.45rem] leading-tight">
          <Link href={`/portfolio/${project.slug}`} className="after:absolute after:inset-0">
            {project.title}
          </Link>
        </H>
      </div>
    </article>
  )
}
