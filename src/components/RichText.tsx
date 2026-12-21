import { RichText as PayloadRichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

type Props = { data: unknown; className?: string }

export function hasRichText(data: unknown): boolean {
  const root = (data as { root?: { children?: { children?: { text?: string }[] }[] } })?.root
  if (!root?.children?.length) return false
  return root.children.some((c) => (c.children ?? []).some((t) => (t.text ?? '').trim().length > 0))
}

export function RichText({ data, className = '' }: Props) {
  if (!hasRichText(data)) return null
  return (
    <div className={`prose-studio ${className}`}>
      <PayloadRichText data={data as SerializedEditorState} />
    </div>
  )
}
