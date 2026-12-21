'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { trackEvent } from '../lib/analytics'

type Props = {
  href: string
  event?: string
  className?: string
  children: ReactNode
  external?: boolean
  'aria-label'?: string
}

/** A link that reports a meaningful click to analytics (when analytics is enabled). */
export function TrackedLink({ href, event, className, children, external, ...rest }: Props) {
  const onClick = () => event && trackEvent(event, { href })
  const isExternal = external || /^(https?:|mailto:|tel:|sms:)/.test(href)
  if (isExternal) {
    const newTab = /^https?:/.test(href)
    return (
      <a
        href={href}
        onClick={onClick}
        className={className}
        {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...rest}
      >
        {children}
      </a>
    )
  }
  return (
    <Link href={href} onClick={onClick} className={className} {...rest}>
      {children}
    </Link>
  )
}
