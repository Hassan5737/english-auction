import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { EmptyState } from '../components/ui/Section'

export function MyActivityPage() {
  useDocumentTitle('My activity — English Auction')

  return (
    <section className="mx-auto max-w-7xl px-[var(--page-gutter)] py-16">
      <EmptyState
        title="Your seat at the auction"
        description="Connect an injected wallet to see the bids, refunds and withdrawals tied to your address."
      />
    </section>
  )
}
