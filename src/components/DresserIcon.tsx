import { useId } from 'react'

/**
 * The three-drawer dresser from the business card. Drawn in currentColor, with the
 * drawer lines and pulls cut out so the background shows through.
 */
export function DresserIcon({ className = '' }: { className?: string }) {
  const id = `dresser-${useId().replace(/:/g, '')}`
  return (
    <svg viewBox="20 28 745 634" className={className} aria-hidden="true" focusable="false">
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="785" height="684">
          <rect width="785" height="684" fill="#fff" />
          <g fill="none" stroke="#000" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M50 54H738M90 108H700M92 578H698" />
            <rect x="102" y="140" width="588" height="126" />
            <rect x="102" y="294" width="588" height="122" />
            <rect x="102" y="446" width="588" height="122" />
            {[192, 344, 496].flatMap((y) =>
              [230, 562].map((x) => (
                <path
                  key={`${x}-${y}`}
                  transform={`translate(${x} ${y})`}
                  d="M-50 -2c4-10 18-12 24-2c4 8 2 18 10 24c8 5 24 5 32 0c8-6 6-16 10-24c6-10 20-8 24 2"
                />
              )),
            )}
          </g>
        </mask>
      </defs>
      <g mask={`url(#${id})`} fill="currentColor">
        <rect x="28" y="34" width="730" height="44" rx="22" />
        <path d="M62 76H724V92H710V586H76V92H62Z" />
        <path d="M78 588H708C730 588 746 600 746 620V658H708C690 658 680 626 640 624C560 620 470 640 393 640C316 640 226 620 146 624C106 626 96 658 78 658H40V620C40 600 56 588 78 588Z" />
      </g>
    </svg>
  )
}
