'use client'

import Link from 'next/link'
import { useActionState, useEffect, useRef, useState, startTransition } from 'react'
import { submitInquiry, type InquiryState } from '../app/(frontend)/actions'
import { FURNITURE_TYPES } from '../config/furniture'
import { EVENTS, trackEvent } from '../lib/analytics'
import { INQUIRY_LIMITS } from '../lib/inquiry'

type Variant = 'quote' | 'trade' | 'contact'

type Props = {
  variant: Variant
  services?: string[]
  pieceSlug?: string
  pieceTitle?: string
  defaultMessage?: string
}

const initial: InquiryState = { status: 'idle' }

/** Shrinks a photo in the browser (max 1800px, JPEG) so uploads are fast and fit server limits. Also strips location data. */
async function shrinkImage(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) return file
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob: Blob | null = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.82))
    if (!blob) return file
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' })
  } catch {
    return file // e.g. a format this browser can't decode; the server will validate it
  }
}

const label = 'mb-2 block text-[0.92rem] font-medium'
const hint = 'mt-1.5 text-[0.85rem] text-muted'
const input =
  'block w-full min-h-12 border border-charcoal/25 bg-paper px-4 py-3 text-base text-charcoal placeholder:text-charcoal/40 focus:border-charcoal focus:outline-none focus-visible:outline-2 focus-visible:outline-walnut aria-[invalid=true]:border-[#9b2c1f]'
const errorText = 'mt-1.5 text-[0.88rem] text-[#9b2c1f]'

export function QuoteForm({
  variant,
  services = [],
  pieceSlug,
  pieceTitle,
  defaultMessage,
}: Props) {
  const [state, formAction, pending] = useActionState(submitInquiry, initial)
  const [files, setFiles] = useState<File[]>([])
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [preparing, setPreparing] = useState(false)
  const startedAt = useRef(0)
  const successRef = useRef<HTMLDivElement>(null)
  const errorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    startedAt.current = Date.now()
  }, [])

  useEffect(() => {
    if (state.status === 'success') {
      trackEvent(EVENTS.quoteSubmit, { type: variant })
      successRef.current?.focus()
    } else if (state.status === 'error') {
      errorRef.current?.focus()
    }
  }, [state, variant])

  const err = (k: string) => state.errors?.[k as keyof typeof state.errors]
  const a11y = (k: string) =>
    err(k) ? { 'aria-invalid': true as const, 'aria-describedby': `${k}-error` } : {}

  if (state.status === 'success') {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="border border-olive-ink/40 bg-paper p-8 sm:p-10 focus:outline-none"
      >
        <p className="eyebrow mb-3 text-olive-ink">Sent</p>
        <h2 className="text-4xl">Thank you — it’s on its way.</h2>
        <p className="mt-4 max-w-lg leading-relaxed text-muted">
          Your message was received. You’ll hear back by your preferred contact method. If anything
          is urgent, feel free to follow up.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/portfolio" className="underline underline-offset-4">
            Browse the portfolio
          </Link>
          <Link href="/available-pieces" className="underline underline-offset-4">
            See available pieces
          </Link>
        </div>
      </div>
    )
  }

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? [])
    const next = [...files, ...picked].slice(0, INQUIRY_LIMITS.maxPhotos)
    setPhotoError(
      files.length + picked.length > INQUIRY_LIMITS.maxPhotos
        ? `Up to ${INQUIRY_LIMITS.maxPhotos} photos — the extras were left out.`
        : null,
    )
    setFiles(next)
    e.target.value = ''
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    fd.set('startedAt', String(startedAt.current))
    fd.delete('photos')
    if (files.length) {
      setPreparing(true)
      const shrunk = await Promise.all(files.map(shrinkImage))
      setPreparing(false)
      const total = shrunk.reduce((n, f) => n + f.size, 0)
      if (total > INQUIRY_LIMITS.maxTotalBytes) {
        setPhotoError('Those photos are too large together. Try fewer photos.')
        return
      }
      shrunk.forEach((f) => fd.append('photos', f))
    }
    startTransition(() => formAction(fd))
  }

  const busy = pending || preparing
  const isQuote = variant === 'quote'
  const isTrade = variant === 'trade'

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-7" aria-describedby="form-note">
      <input
        type="hidden"
        name="inquiryType"
        value={variant === 'contact' && pieceSlug ? 'piece' : variant}
      />
      {pieceSlug && <input type="hidden" name="piece" value={pieceSlug} />}
      {/* Honeypot: hidden from people, tempting for bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div ref={errorRef} tabIndex={-1} aria-live="assertive" className="focus:outline-none">
        {state.status === 'error' && state.message && (
          <p className="border-l-2 border-[#9b2c1f] bg-paper px-4 py-3 text-[0.95rem] text-[#9b2c1f]">
            {state.message}
          </p>
        )}
      </div>

      {pieceTitle && (
        <p className="border border-rule bg-paper px-4 py-3 text-[0.95rem]">
          Asking about: <strong className="font-medium">{pieceTitle}</strong>
        </p>
      )}

      <div className="grid gap-7 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={label}>
            Your name
          </label>
          <input
            id="name"
            name="name"
            autoComplete="name"
            required
            className={input}
            {...a11y('name')}
          />
          {err('name') && (
            <p id="name-error" className={errorText}>
              {err('name')}
            </p>
          )}
        </div>
        {isTrade && (
          <div>
            <label htmlFor="businessName" className={label}>
              Business <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id="businessName"
              name="businessName"
              autoComplete="organization"
              className={input}
            />
          </div>
        )}
        <div>
          <label htmlFor="email" className={label}>
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            className={input}
            {...a11y('email')}
          />
          {err('email') && (
            <p id="email-error" className={errorText}>
              {err('email')}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="phone" className={label}>
            Phone <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className={input}
            {...a11y('phone')}
          />
          {err('phone') && (
            <p id="phone-error" className={errorText}>
              {err('phone')}
            </p>
          )}
        </div>
        {!isTrade && (
          <fieldset>
            <legend className={label}>Best way to reach you</legend>
            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1">
              {[
                ['email', 'Email'],
                ['phone', 'Phone call'],
                ['text', 'Text'],
              ].map(([v, l]) => (
                <label key={v} className="flex min-h-11 items-center gap-2.5">
                  <input
                    type="radio"
                    name="preferredContact"
                    value={v}
                    defaultChecked={v === 'email'}
                    className="h-5 w-5 accent-charcoal"
                  />
                  {l}
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </div>

      {isQuote && (
        <>
          <div className="grid gap-7 sm:grid-cols-2">
            <div>
              <label htmlFor="furnitureType" className={label}>
                What kind of furniture?
              </label>
              <select id="furnitureType" name="furnitureType" className={input} defaultValue="">
                <option value="">Choose one</option>
                {FURNITURE_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            {services.length > 0 && (
              <div>
                <label htmlFor="serviceRequested" className={label}>
                  Service <span className="font-normal text-muted">(optional)</span>
                </label>
                <select
                  id="serviceRequested"
                  name="serviceRequested"
                  className={input}
                  defaultValue=""
                >
                  <option value="">Not sure yet</option>
                  {services.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div>
            <label htmlFor="workWanted" className={label}>
              What would you like done?
            </label>
            <textarea
              id="workWanted"
              name="workWanted"
              rows={4}
              required
              className={input}
              placeholder="e.g. The top is water-stained and one drawer sticks. I’d love a lighter, natural finish."
              {...a11y('workWanted')}
            />
            {err('workWanted') && (
              <p id="workWanted-error" className={errorText}>
                {err('workWanted')}
              </p>
            )}
          </div>
          <div className="grid gap-7 sm:grid-cols-2">
            <div>
              <label htmlFor="dimensions" className={label}>
                Approximate size <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id="dimensions"
                name="dimensions"
                className={input}
                placeholder='e.g. 60" wide × 18" deep × 32" tall'
              />
            </div>
            <div>
              <label htmlFor="pickupDelivery" className={label}>
                Pickup or delivery?
              </label>
              <select
                id="pickupDelivery"
                name="pickupDelivery"
                className={input}
                defaultValue="unsure"
              >
                <option value="dropoff">I can drop it off</option>
                <option value="pickup">I would need pickup</option>
                <option value="unsure">Not sure yet</option>
              </select>
            </div>
          </div>

          <div>
            <span className={label} id="photos-label">
              Photos{' '}
              <span className="font-normal text-muted">
                (up to {INQUIRY_LIMITS.maxPhotos}, optional but very helpful)
              </span>
            </span>
            <p className={hint} id="photos-hint">
              The whole piece from the front, plus close-ups of any damage. Photos are kept private.
            </p>
            <label className="mt-3 flex min-h-14 cursor-pointer items-center justify-center border border-dashed border-charcoal/40 bg-paper px-4 text-[0.95rem] hover:border-charcoal focus-within:outline-2 focus-within:outline-walnut">
              <input
                type="file"
                name="photos"
                accept="image/*"
                multiple
                onChange={onPick}
                className="sr-only"
                aria-labelledby="photos-label"
                aria-describedby="photos-hint"
                disabled={files.length >= INQUIRY_LIMITS.maxPhotos}
              />
              {files.length >= INQUIRY_LIMITS.maxPhotos
                ? 'Photo limit reached'
                : files.length
                  ? 'Add more photos'
                  : 'Choose photos'}
            </label>
            {files.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Selected photos">
                {files.map((f, i) => (
                  <li
                    key={`${f.name}-${i}`}
                    className="flex items-center gap-2 border border-rule bg-paper py-1 pr-1 pl-3 text-sm"
                  >
                    <span className="max-w-[12rem] truncate">{f.name}</span>
                    <button
                      type="button"
                      onClick={() => setFiles(files.filter((_, j) => j !== i))}
                      className="min-h-9 min-w-9 text-muted hover:text-charcoal"
                      aria-label={`Remove ${f.name}`}
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {(photoError || err('photos')) && (
              <p className={errorText} role="alert">
                {photoError || err('photos')}
              </p>
            )}
          </div>
        </>
      )}

      <div>
        <label htmlFor="message" className={label}>
          {isQuote ? (
            <>
              Anything else? <span className="font-normal text-muted">(optional)</span>
            </>
          ) : isTrade ? (
            'What do you have in mind?'
          ) : (
            'Message'
          )}
        </label>
        <textarea
          id="message"
          name="message"
          rows={isQuote ? 3 : 5}
          className={input}
          defaultValue={defaultMessage}
          placeholder={
            isTrade
              ? 'The kinds of pieces you have, how often, and any timing you need.'
              : undefined
          }
          {...a11y('message')}
        />
        {err('message') && (
          <p id="message-error" className={errorText}>
            {err('message')}
          </p>
        )}
      </div>

      <div className="grid gap-7 sm:grid-cols-2">
        {isQuote && (
          <div>
            <label htmlFor="budget" className={label}>
              Budget <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id="budget"
              name="budget"
              className={input}
              placeholder="If you have a range in mind"
            />
          </div>
        )}
        <div>
          <label htmlFor="referralSource" className={label}>
            How did you hear about us? <span className="font-normal text-muted">(optional)</span>
          </label>
          <select id="referralSource" name="referralSource" className={input} defaultValue="">
            <option value="">Choose one</option>
            <option value="marketplace">Facebook Marketplace</option>
            <option value="instagram">Instagram</option>
            <option value="facebook">Facebook</option>
            <option value="google">Google search or Maps</option>
            <option value="trade-referral">A shop or designer</option>
            <option value="word-of-mouth">Friend or family</option>
            <option value="qr">Business card or QR code</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-12 items-center justify-center bg-charcoal px-8 text-[0.98rem] font-medium text-paper transition-colors hover:bg-walnut disabled:cursor-wait disabled:opacity-70"
        >
          {preparing
            ? 'Preparing photos…'
            : pending
              ? 'Sending…'
              : isQuote
                ? 'Send quote request'
                : 'Send message'}
        </button>
        <p id="form-note" className="text-[0.85rem] text-muted">
          No obligation. Your details are only used to reply to you.{' '}
          <Link href="/privacy" className="underline underline-offset-2">
            Privacy
          </Link>
        </p>
      </div>
      <p className="sr-only" aria-live="polite">
        {busy ? 'Sending your message' : ''}
      </p>
    </form>
  )
}
