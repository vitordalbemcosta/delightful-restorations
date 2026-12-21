import type { CollectionBeforeChangeHook } from 'payload'
import sharp from 'sharp'

/**
 * Creates a tiny blurred preview (a few hundred bytes) shown while the real photo loads.
 * Failures are ignored so an upload never breaks because of this.
 */
export const blurPlaceholder: CollectionBeforeChangeHook = async ({ data, req }) => {
  const file = req.file
  if (!file?.data || !file.mimetype?.startsWith('image/')) return data
  try {
    const buf = await sharp(file.data)
      .resize(16, 16, { fit: 'inside' })
      .webp({ quality: 40 })
      .toBuffer()
    return { ...data, blurDataURL: `data:image/webp;base64,${buf.toString('base64')}` }
  } catch {
    return data
  }
}
