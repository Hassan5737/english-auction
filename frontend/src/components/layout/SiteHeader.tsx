import { NavLink } from 'react-router-dom'
import { Badge } from '../ui/Badge'
import { Brand } from '../brand/Brand'
import { WalletButton } from '../wallet/WalletButton'
import { cn } from '../../lib/cn'

const navItems = [
  { to: '/auction', label: 'The auction' },
  { to: '/activity', label: 'Activity' },
  { to: '/my-activity', label: 'My activity' },
] as const

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-cream-100/[0.08] bg-ink-950/72 backdrop-blur-2xl">
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center gap-x-6 gap-y-1 px-[var(--page-gutter)] py-2.5">
        <Brand />
        <nav aria-label="Primary" className="order-3 -mx-1 flex w-full items-center gap-1 md:order-none md:mx-0 md:w-auto md:flex-1 md:justify-center">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'focus-ring relative rounded-full px-3.5 py-2 text-[0.8125rem] font-medium transition-colors duration-200',
                  isActive
                    ? 'bg-cream-100/[0.06] text-cream-50'
                    : 'text-cream-400 hover:bg-cream-100/[0.04] hover:text-cream-100',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3.5 -bottom-[1px] h-px bg-gradient-to-r from-transparent via-champagne-300/80 to-transparent"
                    />
                  ) : null}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <Badge tone="sage" dot className="whitespace-nowrap">
            Sepolia
          </Badge>
          <WalletButton />
        </div>
      </div>
    </header>
  )
}
