type Status = 'available' | 'reserved' | 'sold' | string

const map: Record<string, { label: string; cls: string }> = {
  available: { label: 'Available', cls: 'border-olive-ink text-olive-ink bg-paper/90' },
  reserved: { label: 'Reserved', cls: 'border-walnut text-walnut bg-paper/90' },
  sold: { label: 'Sold', cls: 'border-charcoal bg-charcoal text-paper' },
}

export function StatusBadge({ status, className = '' }: { status: Status; className?: string }) {
  const s = map[status] ?? map.available
  return (
    <span
      className={`inline-block border px-2.5 py-1 text-[0.68rem] font-semibold tracking-[0.14em] uppercase ${s.cls} ${className}`}
    >
      {s.label}
    </span>
  )
}
