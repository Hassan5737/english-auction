import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { EmptyState } from '../components/ui/Section'

export function AuctionPage() {
  useDocumentTitle('The auction — English Auction')

  return (
    <section className="mx-auto max-w-7xl px-[var(--page-gutter)] py-16">
      <EmptyState
        title="The saleroom is being prepared"
        description="Read-only auction state, the NFT preview and the bid panel arrive in the next stage."
      />
    </section>
  )
}
