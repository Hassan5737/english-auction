import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { EmptyState } from '../components/ui/Section'
import { ArrowIcon } from '../components/ui/Button'

export function NotFoundPage() {
  useDocumentTitle('Page not found — English Auction')

  return (
    <section className="mx-auto max-w-3xl px-[var(--page-gutter)] py-24">
      <EmptyState
        title="No such lot"
        description="This address is not part of the saleroom."
        action={
          <Link to="/" className="focus-ring inline-flex items-center gap-2 rounded-full border border-cream-100/15 px-5 py-2.5 text-sm font-semibold text-cream-100">
            Return to the entrance <ArrowIcon />
          </Link>
        }
      />
    </section>
  )
}
