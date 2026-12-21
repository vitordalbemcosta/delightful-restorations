import Link from 'next/link'

export function Breadcrumbs({ items }: { items: { name: string; path?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {it.path && i < items.length - 1 ? (
              <Link
                href={it.path}
                className="hover:text-charcoal hover:underline underline-offset-4"
              >
                {it.name}
              </Link>
            ) : (
              <span
                aria-current={i === items.length - 1 ? 'page' : undefined}
                className="text-charcoal"
              >
                {it.name}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
