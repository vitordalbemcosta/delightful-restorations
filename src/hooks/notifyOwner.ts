import type { CollectionAfterChangeHook } from 'payload'

const TYPE_LABEL: Record<string, string> = {
  quote: 'New restoration quote request',
  trade: 'New trade inquiry',
  piece: 'Someone is interested in a piece',
  contact: 'New website message',
}

function esc(s: unknown): string {
  return String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
}

/**
 * Emails the owner when a new form submission arrives — but only if email is
 * configured (RESEND_API_KEY + NOTIFY_EMAIL, comma-separated for several people). Submissions are always saved first,
 * and an email failure never breaks the form.
 */
export const notifyOwner: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
  if (operation !== 'create') return doc
  // NOTIFY_EMAIL may hold several addresses separated by commas.
  const to = (process.env.NOTIFY_EMAIL || '')
    .split(',')
    .map((a) => a.trim())
    .filter(Boolean)
  if (!to.length || !process.env.RESEND_API_KEY) return doc

  const adminUrl = `${(process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '')}/admin/collections/quote-requests/${doc.id}`
  const rows: [string, unknown][] = [
    ['Name', doc.name],
    ['Business', doc.businessName],
    ['Email', doc.email],
    ['Phone', doc.phone],
    ['Prefers', doc.preferredContact],
    ['Furniture', doc.furnitureType],
    ['Service', doc.serviceRequested],
    ['What they want', doc.workWanted],
    ['Size', doc.dimensions],
    ['Pickup/delivery', doc.pickupDelivery],
    ['Budget', doc.budget],
    ['Heard about you via', doc.referralSource],
    ['Message', doc.message],
    ['Photos attached', Array.isArray(doc.photos) ? doc.photos.length : 0],
  ]
  const html = `<h2>${esc(TYPE_LABEL[doc.inquiryType] ?? TYPE_LABEL.contact)}</h2>
<table cellpadding="6">${rows
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(
      ([k, v]) =>
        `<tr><td><strong>${esc(k)}</strong></td><td>${esc(v).replace(/\n/g, '<br>')}</td></tr>`,
    )
    .join('')}</table>
<p><a href="${esc(adminUrl)}">Open it in your website admin</a></p>`

  try {
    await req.payload.sendEmail({
      to,
      replyTo: doc.email,
      subject: `${TYPE_LABEL[doc.inquiryType] ?? 'New message'} — ${doc.name}`,
      html,
    })
  } catch (err) {
    req.payload.logger.error({
      err,
      msg: 'Quote notification email failed (submission was saved).',
    })
  }
  return doc
}
