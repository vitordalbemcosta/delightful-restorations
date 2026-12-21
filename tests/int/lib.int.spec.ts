import { describe, expect, it } from 'vitest'
import { checkPhotos, looksLikeBot, parseInquiry } from '@/lib/inquiry'
import { breadcrumbJsonLd, serializeJsonLd } from '@/lib/jsonld'
import { buildMarketplaceListing, formatDimensions } from '@/lib/marketplace'
import { slugify } from '@/fields/slug'

const fd = (o: Record<string, string>) => {
  const f = new FormData()
  for (const [k, v] of Object.entries(o)) f.set(k, v)
  return f
}

describe('inquiry validation', () => {
  it('requires name, email and what they want done for quotes', () => {
    const { data, errors } = parseInquiry(fd({ inquiryType: 'quote' }))
    expect(data).toBeUndefined()
    expect(errors.name).toBeTruthy()
    expect(errors.email).toBeTruthy()
    expect(errors.workWanted).toBeTruthy()
  })

  it('accepts a valid quote and drops unknown select values', () => {
    const { data } = parseInquiry(
      fd({
        inquiryType: 'quote',
        name: 'Ann',
        email: 'ANN@example.com',
        workWanted: 'Refinish top',
        furnitureType: 'spaceship',
      }),
    )
    expect(data?.email).toBe('ann@example.com')
    expect(data?.furnitureType).toBeUndefined()
  })

  it('needs a phone number when phone contact is preferred', () => {
    const { errors } = parseInquiry(
      fd({
        inquiryType: 'contact',
        name: 'Ann',
        email: 'a@b.co',
        message: 'hi',
        preferredContact: 'phone',
      }),
    )
    expect(errors.phone).toBeTruthy()
  })

  it('flags honeypot and instant submissions as bots', () => {
    const now = Date.now()
    expect(looksLikeBot(fd({ website: 'spam', startedAt: String(now - 10_000) }), now)).toBe(true)
    expect(looksLikeBot(fd({ startedAt: String(now - 500) }), now)).toBe(true)
    expect(looksLikeBot(fd({ startedAt: String(now - 10_000) }), now)).toBe(false)
  })

  it('rejects too many or wrong-type photos', () => {
    const f = new FormData()
    for (let i = 0; i < 6; i++)
      f.append('photos', new File(['x'], `${i}.jpg`, { type: 'image/jpeg' }))
    expect(checkPhotos(f).ok).toBe(false)
    const g = new FormData()
    g.append('photos', new File(['x'], 'a.pdf', { type: 'application/pdf' }))
    expect(checkPhotos(g).ok).toBe(false)
  })
})

describe('helpers', () => {
  it('slugifies titles', () => {
    expect(slugify('1960s Walnut Dresser & Mirror!')).toBe('1960s-walnut-dresser-and-mirror')
  })

  it('formats dimensions', () => {
    expect(formatDimensions({ width: 60, depth: 18, height: 32, unit: 'in' })).toBe(
      '60" W × 18" D × 32" H',
    )
    expect(formatDimensions({})).toBeUndefined()
  })

  it('builds a Marketplace listing without a hidden price', () => {
    const l = buildMarketplaceListing({
      title: 'Oak table',
      price: 300,
      hidePrice: true,
      url: 'https://x.test/p',
      city: 'Saint Paul',
      state: 'MN',
    })
    expect(l.body).not.toContain('$300')
    expect(l.body).toContain('https://x.test/p')
    expect(l.body).toContain('Pickup in Saint Paul, MN')
  })

  it('escapes JSON-LD so it cannot break out of the script tag', () => {
    const out = serializeJsonLd({ name: '</script><script>alert(1)</script>' })
    expect(out).not.toContain('</script>')
  })

  it('numbers breadcrumbs from 1 with absolute URLs', () => {
    const b = breadcrumbJsonLd('https://x.test', [
      { name: 'Home', path: '/' },
      { name: 'Portfolio', path: '/portfolio' },
    ]) as {
      itemListElement: { position: number; item: string }[]
    }
    expect(b.itemListElement[1]).toMatchObject({ position: 2, item: 'https://x.test/portfolio' })
  })
})
