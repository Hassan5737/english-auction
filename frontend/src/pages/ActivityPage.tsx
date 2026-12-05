import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { EmptyState } from '../components/ui/Section'

export function ActivityPage() {
  useDocumentTitle('Activity — English Auction')

  return (
    <section className="mx-auto max-w-7xl px-[var(--page-gutter)] py-16">
      <EmptyState
        title="The ledger opens soon"
        description="Every Start, Bid, Withdraw and End event will be indexed from the deployment block and listed here."
      />
    </section>
  )
}
