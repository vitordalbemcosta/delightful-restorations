import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload'

/**
 * Refreshes cached pages after the owner saves something in the admin.
 * `next/cache` is imported lazily so scripts (seed, tests) that load the
 * Payload config outside Next.js keep working.
 */
async function revalidate(paths: string[], layout = false) {
  try {
    const { revalidatePath } = await import('next/cache')
    if (layout) revalidatePath('/', 'layout')
    for (const p of paths) revalidatePath(p)
  } catch {
    // Not running inside Next (seed script, tests) — nothing to revalidate.
  }
}

export const revalidateCollection =
  (basePath: string): CollectionAfterChangeHook =>
  async ({ doc, previousDoc }) => {
    const paths = ['/', basePath, '/sitemap.xml']
    if (doc?.slug) paths.push(`${basePath}/${doc.slug}`)
    if (previousDoc?.slug && previousDoc.slug !== doc?.slug)
      paths.push(`${basePath}/${previousDoc.slug}`)
    await revalidate(paths)
    return doc
  }

export const revalidateCollectionDelete =
  (basePath: string): CollectionAfterDeleteHook =>
  async ({ doc }) => {
    await revalidate(['/', basePath, `${basePath}/${doc?.slug ?? ''}`, '/sitemap.xml'])
    return doc
  }

/** Globals affect every page (header, footer, metadata) so revalidate the whole site. */
export const revalidateEverything: GlobalAfterChangeHook = async ({ doc }) => {
  await revalidate([], true)
  return doc
}

export const revalidateEverythingCollection: CollectionAfterChangeHook = async ({ doc }) => {
  await revalidate([], true)
  return doc
}
