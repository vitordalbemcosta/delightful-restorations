import Image from 'next/image'
import Link from 'next/link'
import type { Media } from '../payload-types'
import { normalizeMediaUrl } from './MediaImage'

/** Text wordmark built from the configurable business name, or an uploaded logo. */
export function Wordmark({
  name,
  logo,
  className = '',
}: {
  name: string
  logo?: Media | null
  className?: string
}) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center ${className}`}
      aria-label={`${name} — home`}
    >
      {logo?.url ? (
        <Image
          src={normalizeMediaUrl(logo.url)}
          alt={name}
          width={logo.width ?? 200}
          height={logo.height ?? 60}
          className="h-8 w-auto"
          priority
        />
      ) : (
        <span className="font-serif text-[1.3rem] leading-none tracking-[-0.01em] whitespace-nowrap min-[400px]:text-[1.45rem] sm:text-[1.7rem]">
          {name}
        </span>
      )}
    </Link>
  )
}
