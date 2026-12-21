import type { ReactNode } from 'react'

type Props = {
  eyebrow?: string
  title: ReactNode
  intro?: ReactNode
  as?: 'h1' | 'h2'
  align?: 'left' | 'center'
  className?: string
  id?: string
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  as = 'h2',
  align = 'left',
  className = '',
  id,
}: Props) {
  const Tag = as
  const size =
    as === 'h1'
      ? 'text-[2.6rem] leading-[1.05] sm:text-6xl'
      : 'text-[2.1rem] leading-[1.1] sm:text-5xl'
  return (
    <div className={`${align === 'center' ? 'mx-auto text-center' : ''} max-w-3xl ${className}`}>
      {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
      <Tag id={id} className={size}>
        {title}
      </Tag>
      {intro && <div className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{intro}</div>}
    </div>
  )
}
