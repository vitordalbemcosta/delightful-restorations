import { notFound } from 'next/navigation'

/** Catches unknown URLs so they render the styled 404 page inside the site layout. */
export default function CatchAll() {
  notFound()
}
