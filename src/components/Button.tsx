import Link from 'next/link'
import type { ReactNode } from 'react'
import { TrackedLink } from './TrackedLink'

type Variant = 'primary' | 'secondary' | 'text' | 'inverse'

const styles: Record<Variant, string> = {
  primary:
    'bg-charcoal text-paper hover:bg-walnut border border-charcoal hover:border-walnut px-6 py-3.5',
  secondary:
    'border border-charcoal/80 text-charcoal hover:bg-charcoal hover:text-paper px-6 py-3.5',
  inverse: 'bg-paper text-charcoal hover:bg-linen border border-paper px-6 py-3.5',
  text: 'text-charcoal underline decoration-charcoal/30 underline-offset-[6px] hover:decoration-walnut py-1',
}

type Props = {
  href: string
  children: ReactNode
  variant?: Variant
  className?: string
  /** Analytics event name, e.g. "request_quote_click". */
  track?: string
  external?: boolean
}

export function Button({
  href,
  children,
  variant = 'primary',
  className = '',
  track,
  external,
}: Props) {
  const cls = `inline-flex min-h-11 items-center justify-center gap-2 text-[0.95rem] font-medium tracking-[0.01em] transition-colors duration-200 ${styles[variant]} ${className}`
  if (track || external) {
    return (
      <TrackedLink href={href} event={track} className={cls} external={external}>
        {children}
      </TrackedLink>
    )
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  )
}
