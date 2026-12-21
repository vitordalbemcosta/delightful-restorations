import { Button } from '@/components/Button'
import { Container } from '@/components/Container'

export default function NotFound() {
  return (
    <Container size="narrow" className="py-24 text-center sm:py-36">
      <p className="eyebrow mb-4">404</p>
      <h1 className="text-5xl sm:text-6xl">This page has moved on.</h1>
      <p className="mt-5 text-lg text-muted">It may have sold, or the link may be out of date.</p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button href="/available-pieces">Available Pieces</Button>
        <Button href="/" variant="secondary">
          Back home
        </Button>
      </div>
    </Container>
  )
}
