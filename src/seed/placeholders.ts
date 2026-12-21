import sharp from 'sharp'

/**
 * Generates clearly-labelled placeholder photos (simple line drawings) so the
 * demo never pretends stock photography is the owner's work.
 */
const SHAPES: Record<string, string> = {
  dresser: `<rect x="300" y="260" width="600" height="520" fill="none" stroke-width="6"/>
    <line x1="300" y1="430" x2="900" y2="430" stroke-width="5"/><line x1="300" y1="600" x2="900" y2="600" stroke-width="5"/>
    <circle cx="520" cy="345" r="10"/><circle cx="680" cy="345" r="10"/><circle cx="520" cy="515" r="10"/><circle cx="680" cy="515" r="10"/><circle cx="520" cy="690" r="10"/><circle cx="680" cy="690" r="10"/>
    <line x1="330" y1="780" x2="320" y2="860" stroke-width="8"/><line x1="870" y1="780" x2="880" y2="860" stroke-width="8"/>`,
  chair: `<path d="M450 200 L450 560 L750 560 L750 200" fill="none" stroke-width="7"/><line x1="450" y1="300" x2="750" y2="300" stroke-width="5"/>
    <rect x="400" y="560" width="400" height="50" fill="none" stroke-width="6"/>
    <line x1="420" y1="610" x2="390" y2="900" stroke-width="8"/><line x1="780" y1="610" x2="810" y2="900" stroke-width="8"/>`,
  table: `<rect x="220" y="430" width="760" height="40" fill="none" stroke-width="6"/>
    <line x1="280" y1="470" x2="300" y2="860" stroke-width="9"/><line x1="920" y1="470" x2="900" y2="860" stroke-width="9"/>
    <line x1="300" y1="560" x2="900" y2="560" stroke-width="4"/>`,
  sideboard: `<rect x="160" y="380" width="880" height="360" fill="none" stroke-width="6"/>
    <line x1="453" y1="380" x2="453" y2="740" stroke-width="5"/><line x1="746" y1="380" x2="746" y2="740" stroke-width="5"/>
    <line x1="420" y1="520" x2="420" y2="600" stroke-width="6"/><line x1="486" y1="520" x2="486" y2="600" stroke-width="6"/>
    <line x1="200" y1="740" x2="185" y2="860" stroke-width="8"/><line x1="1000" y1="740" x2="1015" y2="860" stroke-width="8"/>`,
  nightstand: `<rect x="420" y="360" width="360" height="380" fill="none" stroke-width="6"/><line x1="420" y1="480" x2="780" y2="480" stroke-width="5"/>
    <circle cx="600" cy="420" r="10"/><line x1="440" y1="740" x2="430" y2="860" stroke-width="8"/><line x1="760" y1="740" x2="770" y2="860" stroke-width="8"/>`,
}

export async function placeholderImage(opts: {
  shape: keyof typeof SHAPES
  variant: 'before' | 'after' | 'detail'
  label: string
}) {
  const bg =
    opts.variant === 'before' ? '#cfc9bf' : opts.variant === 'detail' ? '#e5ddd0' : '#e9e1d3'
  const ink = opts.variant === 'before' ? '#7d786f' : '#6b4d3a'
  const tag = opts.variant === 'before' ? 'BEFORE' : opts.variant === 'detail' ? 'DETAIL' : 'AFTER'
  const safe = opts.label.replace(/[<>&"]/g, '')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500" viewBox="0 0 1200 1500">
    <rect width="1200" height="1500" fill="${bg}"/>
    <g transform="translate(0,220)" stroke="${ink}" fill="${ink}" stroke-linecap="square">${SHAPES[opts.shape]}</g>
    <line x1="120" y1="1180" x2="1080" y2="1180" stroke="${ink}" stroke-opacity="0.35" stroke-width="2"/>
    <text x="600" y="1260" font-family="Helvetica, Arial, sans-serif" font-size="34" letter-spacing="8" text-anchor="middle" fill="#20211e">PLACEHOLDER PHOTO · ${tag}</text>
    <text x="600" y="1320" font-family="Georgia, serif" font-size="40" text-anchor="middle" fill="#20211e" fill-opacity="0.75">${safe}</text>
    <text x="600" y="1380" font-family="Helvetica, Arial, sans-serif" font-size="26" text-anchor="middle" fill="#20211e" fill-opacity="0.55">Replace with a real photo in the admin</text>
  </svg>`
  return sharp(Buffer.from(svg)).jpeg({ quality: 82 }).toBuffer()
}
