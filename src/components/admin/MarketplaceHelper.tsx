'use client'

import { useFormFields } from '@payloadcms/ui'
import React, { useEffect, useMemo, useState } from 'react'
import { buildMarketplaceListing } from '../../lib/marketplace'

type Settings = { siteUrl?: string; city?: string; state?: string; pickupDeliveryInfo?: string }

/** Very small Lexical → plain text conversion (paragraph text only). */
function lexicalToText(value: unknown): string {
  const out: string[] = []
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return
    const n = node as { text?: string; children?: unknown[]; type?: string }
    if (typeof n.text === 'string') out.push(n.text)
    if (Array.isArray(n.children)) {
      n.children.forEach(walk)
      if (n.type === 'paragraph' || n.type === 'listitem' || n.type === 'heading') out.push('\n')
    }
  }
  walk((value as { root?: unknown })?.root)
  return out
    .join('')
    .replace(/\n{2,}/g, '\n')
    .trim()
}

/**
 * Shown on the "Price & selling" tab of a piece: assembles ready-to-paste
 * Facebook Marketplace listing text from what's already been entered.
 */
export function MarketplaceHelper() {
  const fields = useFormFields(([f]) => f)
  const [settings, setSettings] = useState<Settings>({})
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/globals/site-settings?depth=0', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : {}))
      .then((s) => setSettings(s as Settings))
      .catch(() => {})
  }, [])

  const v = (path: string) => fields?.[path]?.value as never
  const slug = v('slug') as string | undefined
  const base = (
    settings.siteUrl || (typeof window !== 'undefined' ? window.location.origin : '')
  ).replace(/\/$/, '')

  const listing = useMemo(
    () =>
      buildMarketplaceListing({
        title: v('title'),
        price: v('price'),
        hidePrice: v('hidePrice'),
        shortDescription: v('shortDescription'),
        materials: v('materials'),
        furnitureType: v('furnitureType'),
        dimensions: {
          width: v('dimensions.width'),
          depth: v('dimensions.depth'),
          height: v('dimensions.height'),
          unit: v('dimensions.unit'),
        },
        conditionText: lexicalToText(v('restorationNotes')),
        pickup: (v('pickupDeliveryInformation') as string) || settings.pickupDeliveryInfo,
        url: slug ? `${base}/available-pieces/${slug}` : undefined,
        city: settings.city,
        state: settings.state,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fields, settings, base, slug],
  )

  const copy = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(label)
      setTimeout(() => setCopied(null), 2000)
    } catch {
      setCopied('Select the text and copy it manually')
    }
  }

  const box: React.CSSProperties = {
    width: '100%',
    fontFamily: 'inherit',
    fontSize: 14,
    padding: 12,
    border: '1px solid var(--theme-elevation-150)',
    background: 'var(--theme-elevation-50)',
    color: 'inherit',
  }

  return (
    <div style={{ margin: '24px 0', padding: 20, border: '1px dashed var(--theme-elevation-250)' }}>
      <h3 style={{ marginTop: 0 }}>Facebook Marketplace listing helper</h3>
      <p style={{ marginTop: 0, opacity: 0.75, fontSize: 14 }}>
        Copy this into a new Marketplace listing. It updates as you fill in this page. Save first so
        the website link works. Posting to Facebook is done by you, in the Facebook app.
      </p>
      <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Listing title</label>
      <input readOnly value={listing.title} style={box} aria-label="Marketplace listing title" />
      <button
        type="button"
        className="btn btn--style-secondary btn--size-small"
        onClick={() => copy('Title copied', listing.title)}
      >
        Copy title
      </button>
      <label style={{ display: 'block', fontWeight: 600, margin: '12px 0 4px' }}>Description</label>
      <textarea
        readOnly
        value={listing.body}
        rows={16}
        style={box}
        aria-label="Marketplace listing description"
      />
      <button
        type="button"
        className="btn btn--style-primary btn--size-small"
        onClick={() => copy('Description copied', listing.body)}
      >
        Copy description
      </button>
      <span role="status" style={{ marginLeft: 12, fontSize: 14 }}>
        {copied}
      </span>
    </div>
  )
}
