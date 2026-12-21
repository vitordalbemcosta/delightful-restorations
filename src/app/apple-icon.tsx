import { ImageResponse } from 'next/og'
import { getSiteSettings } from '@/lib/data'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'
export const revalidate = 3600

/** Favicon: the first letter of the business name, so it updates with the brand. */
export default async function Icon() {
  const s = await getSiteSettings()
  const letter = (s.businessName.trim()[0] || 'S').toUpperCase()
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#20211E',
          color: '#F5F1E8',
          fontSize: 120,
          fontFamily: 'Georgia, serif',
        }}
      >
        {letter}
      </div>
    ),
    size,
  )
}
