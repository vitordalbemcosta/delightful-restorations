'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

type LinkItem = { href: string; label: string }

export function MobileNav({ links }: { links: LinkItem[] }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <div className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 px-1.5 sm:px-2 text-[0.88rem]"
      >
        <span className="sr-only sm:not-sr-only">{open ? 'Close' : 'Menu'}</span>
        <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
          {open ? (
            <path d="M5 5l12 12M17 5L5 17" stroke="currentColor" strokeWidth="1.5" />
          ) : (
            <path d="M3 7h16M3 15h16" stroke="currentColor" strokeWidth="1.5" />
          )}
        </svg>
        <span className="sr-only sm:hidden">{open ? 'Close menu' : 'Open menu'}</span>
      </button>
      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto border-t border-rule bg-ivory sm:top-20"
      >
        <nav aria-label="Mobile" className="px-5 pt-6 pb-10 sm:px-8">
          <ul className="divide-y divide-rule">
            {[{ href: '/', label: 'Home' }, ...links, { href: '/contact', label: 'Contact' }].map(
              (l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={pathname === l.href ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                    className="block py-4 font-serif text-[1.9rem] leading-tight aria-[current=page]:text-walnut"
                  >
                    {l.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
          <Link
            href="/request-a-quote"
            onClick={() => setOpen(false)}
            className="mt-8 flex min-h-12 items-center justify-center bg-charcoal text-paper"
          >
            Request a Quote
          </Link>
        </nav>
      </div>
    </div>
  )
}
