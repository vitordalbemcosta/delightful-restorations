/**
 * Pure validation for website inquiries (quote / trade / piece / contact).
 * Kept free of server-only imports so it can be unit-tested and reused.
 */
import { FURNITURE_TYPES } from '../config/furniture'

export const INQUIRY_LIMITS = {
  maxPhotos: 5,
  /** Per photo, after the browser shrinks it. */
  maxPhotoBytes: 4 * 1024 * 1024,
  /** Whole request — Vercel functions accept ~4.5 MB bodies. */
  maxTotalBytes: 4.2 * 1024 * 1024,
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
  minFillMs: 2500,
  perHour: 5,
} as const

export type InquiryType = 'quote' | 'trade' | 'piece' | 'contact'

export type InquiryFields = {
  inquiryType: InquiryType
  name: string
  email: string
  phone?: string
  businessName?: string
  preferredContact?: string
  furnitureType?: string
  serviceRequested?: string
  workWanted?: string
  dimensions?: string
  message?: string
  pickupDelivery?: string
  budget?: string
  referralSource?: string
  piece?: string
}

export type FieldErrors = Partial<Record<keyof InquiryFields | 'photos' | 'form', string>>

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const enumOk = (v: string | undefined, allowed: readonly string[]) => !v || allowed.includes(v)

function str(fd: FormData, key: string, max = 2000): string | undefined {
  const v = fd.get(key)
  if (typeof v !== 'string') return undefined
  // Strip control characters (except newlines/tabs) and trim.
  const cleaned = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim()
  return cleaned ? cleaned.slice(0, max) : undefined
}

export function parseInquiry(fd: FormData): { data?: InquiryFields; errors: FieldErrors } {
  const errors: FieldErrors = {}
  const typeRaw = str(fd, 'inquiryType', 20)
  const inquiryType: InquiryType = (['quote', 'trade', 'piece', 'contact'] as const).includes(
    typeRaw as InquiryType,
  )
    ? (typeRaw as InquiryType)
    : 'contact'

  const data: InquiryFields = {
    inquiryType,
    name: str(fd, 'name', 120) ?? '',
    email: (str(fd, 'email', 200) ?? '').toLowerCase(),
    phone: str(fd, 'phone', 40),
    businessName: str(fd, 'businessName', 160),
    preferredContact: str(fd, 'preferredContact', 20),
    furnitureType: str(fd, 'furnitureType', 40),
    serviceRequested: str(fd, 'serviceRequested', 160),
    workWanted: str(fd, 'workWanted', 3000),
    dimensions: str(fd, 'dimensions', 200),
    message: str(fd, 'message', 5000),
    pickupDelivery: str(fd, 'pickupDelivery', 20),
    budget: str(fd, 'budget', 100),
    referralSource: str(fd, 'referralSource', 40),
    piece: str(fd, 'piece', 120),
  }

  if (!data.name || data.name.length < 2) errors.name = 'Please enter your name.'
  if (!data.email) errors.email = 'Please enter your email so I can reply.'
  else if (!EMAIL.test(data.email)) errors.email = 'That email address doesn’t look quite right.'
  if (data.phone && !/^[\d\s()+.\-x]{7,}$/i.test(data.phone))
    errors.phone = 'Please check the phone number.'
  if (data.preferredContact === 'phone' || data.preferredContact === 'text') {
    if (!data.phone) errors.phone = 'Add a phone number if you’d like a call or text.'
  }
  if (!enumOk(data.preferredContact, ['email', 'phone', 'text'])) data.preferredContact = undefined
  if (
    !enumOk(
      data.furnitureType,
      FURNITURE_TYPES.map((t) => t.value),
    )
  )
    data.furnitureType = undefined
  if (!enumOk(data.pickupDelivery, ['dropoff', 'pickup', 'unsure'])) data.pickupDelivery = undefined
  if (
    !enumOk(data.referralSource, [
      'marketplace',
      'instagram',
      'facebook',
      'google',
      'trade-referral',
      'word-of-mouth',
      'qr',
      'other',
    ])
  )
    data.referralSource = undefined

  if (inquiryType === 'quote') {
    if (!data.workWanted) errors.workWanted = 'Tell me a little about what you’d like done.'
  } else if (inquiryType === 'trade') {
    if (!data.message) errors.message = 'Tell me a little about what you have in mind.'
  } else if (!data.message) {
    errors.message = 'Please write a short message.'
  }

  return Object.keys(errors).length ? { errors } : { data, errors }
}

export type PhotoCheck = { ok: true; files: File[] } | { ok: false; error: string }

export function checkPhotos(fd: FormData): PhotoCheck {
  const files = fd
    .getAll('photos')
    .filter(
      (f): f is File => typeof f === 'object' && f !== null && 'size' in f && (f as File).size > 0,
    )
  if (files.length > INQUIRY_LIMITS.maxPhotos)
    return { ok: false, error: `Please attach up to ${INQUIRY_LIMITS.maxPhotos} photos.` }
  let total = 0
  for (const f of files) {
    if (!(INQUIRY_LIMITS.allowedTypes as readonly string[]).includes(f.type))
      return { ok: false, error: 'Photos must be JPG, PNG or WebP images.' }
    if (f.size > INQUIRY_LIMITS.maxPhotoBytes)
      return { ok: false, error: 'One of the photos is too large. Please try a smaller one.' }
    total += f.size
  }
  if (total > INQUIRY_LIMITS.maxTotalBytes)
    return {
      ok: false,
      error: 'The photos are too large together. Try fewer photos, or email the rest later.',
    }
  return { ok: true, files }
}

/** Basic bot checks: hidden honeypot must be empty and the form can't be submitted instantly. */
export function looksLikeBot(fd: FormData, now = Date.now()): boolean {
  const honeypot = fd.get('website')
  if (typeof honeypot === 'string' && honeypot.trim() !== '') return true
  const started = Number(fd.get('startedAt'))
  if (!Number.isFinite(started) || started <= 0) return true
  if (now - started < INQUIRY_LIMITS.minFillMs) return true
  return false
}
