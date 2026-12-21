import React from 'react'

/** Friendly shortcuts at the top of the admin dashboard. */
export function Welcome() {
  const links: [string, string, string][] = [
    [
      'Add a piece for sale',
      '/admin/collections/pieces/create',
      'Photos, price, size and description.',
    ],
    [
      'Add a before & after project',
      '/admin/collections/projects/create',
      'Show off a transformation.',
    ],
    [
      'Quote requests & messages',
      '/admin/collections/quote-requests',
      'See who has written to you.',
    ],
    ['Edit the homepage', '/admin/globals/homepage', 'Headline, big photo and section text.'],
    [
      'Business info',
      '/admin/globals/site-settings',
      'Name, phone, email, Facebook & Instagram links.',
    ],
  ]
  return (
    <div style={{ marginBottom: 32 }}>
      <h2 style={{ marginBottom: 4 }}>Welcome back</h2>
      <p style={{ marginTop: 0, opacity: 0.75 }}>
        What would you like to do? Pieces and projects go live only when you press{' '}
        <strong>Publish changes</strong>. Everything else goes live when you press <strong>Save</strong>.
      </p>
      <div
        style={{
          display: 'grid',
          gap: 12,
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        }}
      >
        {links.map(([label, href, hint]) => (
          <a
            key={href}
            href={href}
            style={{
              display: 'block',
              padding: '16px 18px',
              border: '1px solid var(--theme-elevation-150)',
              textDecoration: 'none',
              color: 'inherit',
              background: 'var(--theme-elevation-0)',
            }}
          >
            <strong style={{ display: 'block', marginBottom: 4 }}>{label} →</strong>
            <span style={{ fontSize: 13, opacity: 0.7 }}>{hint}</span>
          </a>
        ))}
      </div>
    </div>
  )
}
