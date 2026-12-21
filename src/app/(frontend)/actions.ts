'use server'

import { createHash } from 'crypto'
import { headers } from 'next/headers'
import {
  checkPhotos,
  INQUIRY_LIMITS,
  looksLikeBot,
  parseInquiry,
  type FieldErrors,
} from '@/lib/inquiry'
import { getPayloadClient } from '@/lib/payload'

export type InquiryState = {
  status: 'idle' | 'success' | 'error'
  message?: string
  errors?: FieldErrors
}

/** In-memory limiter (per server instance) as a first, cheap line of defence. */
const recent = new Map<string, number[]>()

function hashIp(ip: string): string {
  return createHash('sha256')
    .update(`${ip}|${process.env.PAYLOAD_SECRET ?? ''}`)
    .digest('hex')
    .slice(0, 32)
}

async function clientIp(): Promise<string> {
  const h = await headers()
  return (
    h.get('x-real-ip') ||
    h.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    h.get('cf-connecting-ip') ||
    'unknown'
  )
}

export async function submitInquiry(
  _prev: InquiryState,
  formData: FormData,
): Promise<InquiryState> {
  // Bots get a fake success so they don't learn to adapt.
  if (looksLikeBot(formData)) return { status: 'success' }

  const { data, errors } = parseInquiry(formData)
  if (!data) {
    return { status: 'error', message: 'Please check the highlighted fields.', errors }
  }

  const photoCheck = checkPhotos(formData)
  if (!photoCheck.ok) {
    return { status: 'error', message: photoCheck.error, errors: { photos: photoCheck.error } }
  }

  const ipHash = hashIp(await clientIp())
  const now = Date.now()
  const hour = 60 * 60 * 1000
  const mem = (recent.get(ipHash) ?? []).filter((t) => now - t < hour)
  if (mem.length >= INQUIRY_LIMITS.perHour) {
    return {
      status: 'error',
      message:
        'You’ve sent a few messages already — please wait a little and try again, or email directly.',
    }
  }

  try {
    const payload = await getPayloadClient()

    // Durable limiter: count this visitor's submissions in the last hour.
    const { totalDocs } = await payload.count({
      collection: 'quote-requests',
      overrideAccess: true,
      where: {
        and: [
          { ipHash: { equals: ipHash } },
          { createdAt: { greater_than: new Date(now - hour).toISOString() } },
        ],
      },
    })
    if (totalDocs >= INQUIRY_LIMITS.perHour) {
      return {
        status: 'error',
        message: 'You’ve sent a few messages already — please wait a little and try again.',
      }
    }

    let pieceId: number | undefined
    if (data.piece) {
      const found = await payload.find({
        collection: 'pieces',
        where: { slug: { equals: data.piece } },
        limit: 1,
        depth: 0,
        overrideAccess: false,
      })
      pieceId = found.docs[0]?.id
    }

    const photoIds: number[] = []
    for (const [i, file] of photoCheck.files.entries()) {
      const buf = Buffer.from(await file.arrayBuffer())
      const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
      const doc = await payload.create({
        collection: 'quote-photos',
        overrideAccess: true,
        data: {},
        file: {
          data: buf,
          mimetype: file.type,
          name: `quote-${now}-${i + 1}.${ext}`,
          size: buf.length,
        },
      })
      photoIds.push(doc.id)
    }

    const { piece: _piece, ...rest } = data
    await payload.create({
      collection: 'quote-requests',
      overrideAccess: true,
      data: {
        ...rest,
        inquiryType: pieceId ? 'piece' : data.inquiryType,
        piece: pieceId,
        photos: photoIds,
        ipHash,
        status: 'new',
      } as never,
    })

    mem.push(now)
    recent.set(ipHash, mem)
    return { status: 'success' }
  } catch (err) {
    console.error('[inquiry] failed to save', err)
    return {
      status: 'error',
      message:
        'Something went wrong on our end and your message was not sent. Please try again in a minute, or reach out by email.',
    }
  }
}
