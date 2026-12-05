import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { WagmiProvider } from 'wagmi'
import { Atmosphere } from './components/layout/Atmosphere'
import { ScrollToTop } from './components/layout/ScrollToTop'
import { SiteFooter } from './components/layout/SiteFooter'
import { SiteHeader } from './components/layout/SiteHeader'
import { ActivityPage } from './pages/ActivityPage'
import { AuctionPage } from './pages/AuctionPage'
import { LandingPage } from './pages/LandingPage'
import { MyActivityPage } from './pages/MyActivityPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { WalletProvider } from './wallet/WalletProvider'
import { wagmiConfig } from './wagmi'

export function App() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 8_000,
            retry: 2,
            refetchOnWindowFocus: false,
          },
        },
      }),
  )

  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <WalletProvider>
          <BrowserRouter>
            <ScrollToTop />
            <a
              href="#main"
              className="sr-only z-[60] rounded-sm bg-champagne-300 px-4 py-3 font-semibold text-ink-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
            >
              Skip to content
            </a>
            <Atmosphere />
            <div className="flex min-h-screen flex-col">
              <SiteHeader />
              <main id="main" className="flex-1">
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/auction" element={<AuctionPage />} />
                  <Route path="/activity" element={<ActivityPage />} />
                  <Route path="/my-activity" element={<MyActivityPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>
              <SiteFooter />
            </div>
          </BrowserRouter>
        </WalletProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}
