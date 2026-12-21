import Link from 'next/link'
import { asMedia, getSiteSettings } from '../lib/data'
import { EVENTS } from '../lib/analytics'
import { Container } from './Container'
import { MobileNav } from './MobileNav'
import { NAV_LINKS } from './nav'
import { TrackedLink } from './TrackedLink'
import { Wordmark } from './Wordmark'

export async function Header() {
  const s = await getSiteSettings()
  return (
    <header className="sticky top-0 z-40 border-b border-rule/80 bg-ivory">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-paper focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <Container
        size="wide"
        className="flex h-16 items-center justify-between gap-3 sm:h-20 sm:gap-6"
      >
        <Wordmark name={s.businessName} logo={asMedia(s.logo)} />
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-8 text-[0.93rem]">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="py-2 text-charcoal/85 underline-offset-[6px] hover:text-charcoal hover:underline"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <TrackedLink
            href="/request-a-quote"
            event={EVENTS.quoteClick}
            className="inline-flex min-h-11 items-center whitespace-nowrap bg-charcoal px-3.5 text-[0.85rem] font-medium text-paper transition-colors hover:bg-walnut sm:px-5"
          >
            <span className="sm:hidden">Quote</span>
            <span className="hidden sm:inline">Request a Quote</span>
          </TrackedLink>
          <MobileNav links={NAV_LINKS.map((l) => ({ ...l }))} />
        </div>
      </Container>
    </header>
  )
}
