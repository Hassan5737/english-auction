import { ExternalIcon } from './Button'

export function AddressLink({
  address,
  href,
  label,
  className,
}: {
  address: string
  href: string
  label?: string
  className?: string
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      title={address}
      className={`link-underline inline-flex items-center gap-1.5 ${className ?? ''}`}
    >
      {label ?? address}
      <ExternalIcon />
    </a>
  )
}
