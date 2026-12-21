import Link from 'next/link'
import { getSiteSettings } from '../lib/data'
import { EVENTS } from '../lib/analytics'
import { telHref } from '../lib/format'
import { DresserIcon } from './DresserIcon'
import { Container } from './Container'
import { NAV_LINKS } from './nav'
import { TrackedLink } from './TrackedLink'

export async function Footer() {
  const s = await getSiteSettings()
  type Social = { href?: string | null; label: string; event?: string }
  const all: Social[] = [
    { href: s.instagramUrl, label: 'Instagram', event: EVENTS.instagramClick },
    { href: s.facebookUrl, label: 'Facebook' },
    {
      href: s.marketplaceProfileUrl,
      label: 'Facebook Marketplace',
      event: EVENTS.marketplaceClick,
    },
    { href: s.googleBusinessUrl, label: 'Google' },
  ]
  const socials = all.filter((x): x is Social & { href: string } => Boolean(x.href))

  return (
    <footer className="mt-24 bg-charcoal text-ivory sm:mt-32">
      <Container size="wide" className="grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="flex items-center gap-3 font-serif text-3xl">
            <DresserIcon className="h-8 w-auto shrink-0" />
            {s.businessName}
          </p>
          {s.footerCopy && (
            <p className="mt-4 max-w-sm leading-relaxed text-ivory/75">{s.footerCopy}</p>
          )}
          <p className="mt-6 text-sm text-ivory/75">
            Based in {s.city}, {s.state} · Serving {s.regionName}
          </p>
        </div>
        <nav aria-label="Footer">
          <p className="eyebrow mb-4 text-ivory/60">Explore</p>
          <ul className="space-y-2.5">
            {[
              ...NAV_LINKS,
              { href: '/request-a-quote', label: 'Request a Quote' },
              { href: '/contact', label: 'Contact' },
            ].map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="text-ivory/90 hover:text-paper hover:underline underline-offset-4"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="eyebrow mb-4 text-ivory/60">Get in touch</p>
          <ul className="space-y-2.5">
            {s.email && (
              <li>
                <TrackedLink
                  href={`mailto:${s.email}`}
                  event={EVENTS.emailClick}
                  className="break-all text-ivory/90 hover:underline underline-offset-4"
                >
                  {s.email}
                </TrackedLink>
              </li>
            )}
            {s.phone && (
              <li>
                <TrackedLink
                  href={telHref(s.phone)}
                  event={EVENTS.phoneClick}
                  className="text-ivory/90 hover:underline underline-offset-4"
                >
                  {s.phone}
                </TrackedLink>
              </li>
            )}
            {socials.map((x) => (
              <li key={x.label}>
                <TrackedLink
                  href={x.href}
                  event={x.event}
                  className="text-ivory/90 hover:underline underline-offset-4"
                >
                  {x.label}
                </TrackedLink>
              </li>
            ))}
            {!s.email && !s.phone && (
              <li>
                <Link href="/contact" className="text-ivory/90 hover:underline underline-offset-4">
                  Send a message
                </Link>
              </li>
            )}
          </ul>
        </div>
      </Container>
      <Container
        size="wide"
        className="flex flex-col gap-2 border-t border-ivory/15 py-6 text-xs text-ivory/60 sm:flex-row sm:justify-between"
      >
        <p>
          © {new Date().getFullYear()} {s.businessName}
        </p>
        <Link href="/privacy" className="hover:text-ivory">
          Privacy
        </Link>
      </Container>
    </footer>
  )
}
