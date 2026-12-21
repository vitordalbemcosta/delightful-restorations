/**
 * Demo content seeder.
 *
 *   pnpm seed          → adds clearly-labelled demo pieces, projects and services
 *   pnpm seed:clear    → removes ALL demo content and placeholder photos
 *
 * Everything created here is marked "Demo content" / "Demo placeholder" in the
 * admin and has "Example" in its title, so it is obvious and easy to delete.
 * Services are created but NOT shown on the website until the owner confirms them
 * (set SEED_SHOW_SERVICES=1 to show them for a local preview).
 */
import { getPayload, type Payload } from 'payload'
import config from '../payload.config'
import { placeholderImage } from './placeholders'

const p = (text: string) => ({
  type: 'paragraph',
  version: 1,
  direction: 'ltr' as const,
  format: '' as const,
  indent: 0,
  textFormat: 0,
  children: [{ type: 'text', version: 1, text, format: 0, detail: 0, mode: 'normal', style: '' }],
})
const rich = (...paras: string[]) => ({
  root: {
    type: 'root',
    version: 1,
    direction: 'ltr' as const,
    format: '' as const,
    indent: 0,
    children: paras.map(p),
  },
})

async function upload(
  payload: Payload,
  shape: Parameters<typeof placeholderImage>[0]['shape'],
  variant: 'before' | 'after' | 'detail',
  label: string,
) {
  const data = await placeholderImage({ shape, variant, label })
  const doc = await payload.create({
    collection: 'media',
    data: { alt: `Placeholder ${variant} image: ${label}`, isPlaceholder: true },
    file: {
      data,
      mimetype: 'image/jpeg',
      name: `placeholder-${shape}-${variant}-${Date.now()}.jpg`,
      size: data.length,
    },
  })
  return doc.id
}

async function clear(payload: Payload) {
  for (const collection of ['pieces', 'projects'] as const) {
    const res = await payload.delete({ collection, where: { isDemo: { equals: true } } })
    console.log(`Removed ${res.docs.length} demo ${collection}`)
  }
  const svc = await payload.delete({
    collection: 'services',
    where: { summary: { contains: '[Demo' } },
  })
  console.log(`Removed ${svc.docs.length} demo services`)
  const media = await payload.delete({
    collection: 'media',
    where: { isPlaceholder: { equals: true } },
  })
  console.log(`Removed ${media.docs.length} placeholder photos`)
}

const SERVICES = [
  [
    'Furniture Refinishing',
    'Stripping a worn or dated finish and applying a new one — stain, paint, oil or clear coat — chosen for how the piece will be used.',
  ],
  [
    'Furniture Restoration',
    'Bringing an older piece back to sound, usable condition while keeping the character that makes it worth saving.',
  ],
  ['Furniture Repair', 'Loose joints, sticking drawers, broken veneer and other structural fixes.'],
  [
    'Vintage Furniture Makeovers',
    'A fresh, modern look for a vintage piece: new color, new hardware, new life.',
  ],
  [
    'Hardware Replacement',
    'Sourcing and fitting new pulls, knobs and hinges, or cleaning and restoring the originals.',
  ],
  [
    'Furniture Sourcing + Refinishing',
    'Looking for something specific? Help finding a solid vintage piece and finishing it to suit your space.',
  ],
] as const

async function seed(payload: Payload) {
  const showServices = process.env.SEED_SHOW_SERVICES === '1'
  for (const [i, [name, summary]] of SERVICES.entries()) {
    const exists = await payload.find({
      collection: 'services',
      where: { name: { equals: name } },
      limit: 1,
    })
    if (exists.docs.length) continue
    await payload.create({
      collection: 'services',
      data: {
        name,
        summary: `${summary} [Demo text — confirm or edit before ticking "Show on website".]`,
        order: (i + 1) * 10,
        showOnWebsite: showServices,
      },
    })
  }
  console.log(`Services ready (shown on website: ${showServices})`)

  const projects = [
    {
      title: 'Example — Mid-century dresser, back to natural walnut',
      shape: 'dresser',
      type: 'dresser',
      featured: true,
      materials: 'Walnut veneer, solid walnut legs',
      finish: 'Hand-rubbed oil',
      work: 'Stripped the old finish\nRepaired lifted veneer on the top\nTightened the drawer runners\nCleaned and polished the original pulls',
      summary:
        'A water-stained six-drawer dresser, stripped and refinished to bring the walnut grain back.',
    },
    {
      title: 'Example — Painted farmhouse table, stripped and refinished',
      shape: 'table',
      type: 'dining-table',
      featured: true,
      materials: 'Solid oak',
      finish: 'Matte clear coat',
      work: 'Removed three layers of paint\nSanded and repaired the top\nNew matte finish',
      summary: 'Three layers of paint came off to reveal the oak underneath.',
    },
    {
      title: 'Example — Credenza with new hardware',
      shape: 'sideboard',
      type: 'sideboard',
      featured: true,
      materials: 'Teak veneer',
      finish: 'Teak oil',
      work: 'Cleaned and re-oiled\nReplaced missing hardware\nFixed a sliding door track',
      summary: 'A tired credenza cleaned up, re-oiled and given new pulls.',
    },
    {
      title: 'Example — Dining chair, regluing and refinish',
      shape: 'chair',
      type: 'chair',
      featured: false,
      materials: 'Beech',
      finish: 'Satin lacquer',
      work: 'Disassembled and reglued every joint\nRefinished the frame',
      summary: 'A wobbly dining chair made solid again.',
    },
  ] as const

  for (const pr of projects) {
    const exists = await payload.find({
      collection: 'projects',
      where: { title: { equals: pr.title } },
      limit: 1,
    })
    if (exists.docs.length) continue
    const before = await upload(payload, pr.shape, 'before', pr.title.replace('Example — ', ''))
    const after = await upload(payload, pr.shape, 'after', pr.title.replace('Example — ', ''))
    const detail = await upload(payload, pr.shape, 'detail', 'Detail')
    await payload.create({
      collection: 'projects',
      draft: false,
      data: {
        _status: 'published',
        title: pr.title,
        isDemo: true,
        featured: pr.featured,
        beforeImages: [before],
        afterImages: [after],
        gallery: [detail],
        summary: `${pr.summary} [Demo project]`,
        story: rich(
          '[Demo story — replace with the real project.] This is where the story of the piece goes: what it looked like when it arrived, what it needed and the choices made along the way.',
          'Keep it short and honest. Two or three paragraphs is plenty.',
        ),
        furnitureType: pr.type,
        materials: pr.materials,
        finish: pr.finish,
        workPerformed: pr.work,
      },
    })
    console.log(`Created project: ${pr.title}`)
  }

  const pieces = [
    {
      title: 'Example — Walnut six-drawer dresser',
      shape: 'dresser',
      type: 'dresser',
      status: 'available',
      price: 0,
      featured: true,
      materials: 'Walnut veneer, solid walnut',
      dims: { width: 60, depth: 18, height: 32 },
    },
    {
      title: 'Example — Oak nightstand',
      shape: 'nightstand',
      type: 'nightstand',
      status: 'available',
      price: 0,
      featured: true,
      materials: 'Solid oak',
      dims: { width: 20, depth: 16, height: 26 },
    },
    {
      title: 'Example — Teak sideboard',
      shape: 'sideboard',
      type: 'sideboard',
      status: 'reserved',
      price: 0,
      featured: true,
      materials: 'Teak veneer',
      dims: { width: 72, depth: 19, height: 30 },
    },
    {
      title: 'Example — Beech side chair',
      shape: 'chair',
      type: 'chair',
      status: 'available',
      price: 0,
      featured: false,
      materials: 'Beech',
      dims: { width: 18, depth: 20, height: 32 },
    },
    {
      title: 'Example — Painted pine table',
      shape: 'table',
      type: 'side-table',
      status: 'sold',
      price: 0,
      featured: false,
      materials: 'Pine',
      dims: { width: 30, depth: 30, height: 29 },
    },
  ] as const

  for (const pc of pieces) {
    const exists = await payload.find({
      collection: 'pieces',
      where: { title: { equals: pc.title } },
      limit: 1,
    })
    if (exists.docs.length) continue
    const main = await upload(payload, pc.shape, 'after', pc.title.replace('Example — ', ''))
    const detail = await upload(payload, pc.shape, 'detail', 'Detail')
    const before = await upload(payload, pc.shape, 'before', pc.title.replace('Example — ', ''))
    await payload.create({
      collection: 'pieces',
      draft: false,
      data: {
        _status: 'published',
        title: pc.title,
        isDemo: true,
        status: pc.status,
        featured: pc.featured,
        // Demo pieces hide their price so no made-up price is ever published.
        hidePrice: true,
        price: pc.price || undefined,
        shortDescription: '[Demo] A short, honest line about the piece goes here.',
        description: rich(
          '[Demo description — replace me.] Describe the piece the way you would to someone standing in front of it.',
        ),
        restorationNotes: rich(
          '[Demo notes] What was done, and any honest notes about condition or character marks.',
        ),
        furnitureType: pc.type,
        materials: pc.materials,
        dimensions: { ...pc.dims, unit: 'in' },
        featuredImage: main,
        gallery: [detail],
        beforeImage: before,
      },
    })
    console.log(`Created piece: ${pc.title}`)
  }
}

async function run() {
  const payload = await getPayload({ config })
  if (process.argv.includes('--clear')) await clear(payload)
  else await seed(payload)
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
