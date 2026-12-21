'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { type ReactNode, useMemo } from 'react'
import { FURNITURE_FILTER_LABELS } from '../config/furniture'

type Item = { id: number | string; status: string; furnitureType?: string | null; node: ReactNode }

/**
 * Lightweight client-side filtering so the inventory page stays static and fast.
 * Filters are mirrored in the URL (?show=sold&type=dresser) so they can be shared.
 */
export function InventoryGrid({ items }: { items: Item[] }) {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const show = params.get('show') === 'sold' ? 'sold' : 'available'
  const type = params.get('type') ?? 'all'

  const types = useMemo(() => {
    const set = new Set(
      items
        .filter((i) => (show === 'sold' ? i.status === 'sold' : i.status !== 'sold'))
        .map((i) => i.furnitureType)
        .filter(Boolean) as string[],
    )
    return [...set]
  }, [items, show])

  const visible = items.filter(
    (i) =>
      (show === 'sold' ? i.status === 'sold' : i.status !== 'sold') &&
      (type === 'all' || i.furnitureType === type),
  )

  const set = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString())
    if (value === null) next.delete(key)
    else next.set(key, value)
    if (key === 'show') next.delete('type')
    const q = next.toString()
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false })
  }

  const chip = (active: boolean) =>
    `min-h-10 border px-4 text-[0.88rem] transition-colors ${active ? 'border-charcoal bg-charcoal text-paper' : 'border-charcoal/20 hover:border-charcoal'}`

  return (
    <div>
      <div className="mb-10 flex flex-col gap-4 border-y border-rule py-4 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Show" className="flex gap-2">
          <button
            type="button"
            className={chip(show === 'available')}
            aria-pressed={show === 'available'}
            onClick={() => set('show', null)}
          >
            Available now
          </button>
          <button
            type="button"
            className={chip(show === 'sold')}
            aria-pressed={show === 'sold'}
            onClick={() => set('show', 'sold')}
          >
            Sold archive
          </button>
        </div>
        {types.length > 1 && (
          <label className="flex items-center gap-3 text-[0.88rem]">
            <span className="text-muted">Type</span>
            <select
              value={types.includes(type) ? type : 'all'}
              onChange={(e) => set('type', e.target.value === 'all' ? null : e.target.value)}
              className="min-h-10 border border-charcoal/20 bg-paper px-3"
            >
              <option value="all">All furniture</option>
              {types.map((t) => (
                <option key={t} value={t}>
                  {FURNITURE_FILTER_LABELS[t] ?? t}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {visible.length} {visible.length === 1 ? 'piece' : 'pieces'} shown
      </p>
      {visible.length > 0 ? (
        <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((i) => (
            <li key={i.id}>{i.node}</li>
          ))}
        </ul>
      ) : (
        <p className="py-10 text-lg text-muted">
          {show === 'sold'
            ? 'Sold pieces will appear here.'
            : 'Nothing available right now — new pieces are being finished. Check the sold archive to see past work.'}
        </p>
      )}
    </div>
  )
}
