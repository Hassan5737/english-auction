import { useEffect, useRef, type ReactNode } from 'react'
import { Button } from './Button'
import { cn } from '../../lib/cn'

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  busy = false,
  children,
}: {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description?: ReactNode
  confirmLabel: string
  busy?: boolean
  children?: ReactNode
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault()
        if (!busy) onClose()
      }}
      onClose={onClose}
      aria-labelledby="confirm-dialog-title"
      className={cn(
        'm-auto w-[min(32rem,calc(100vw-2rem))] rounded-2xl border border-cream-100/12 bg-ink-900 p-0 text-cream-100 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]',
        'backdrop:bg-ink-950/80 backdrop:backdrop-blur-sm',
      )}
    >
      <div className="p-6 sm:p-7">
        <h2 id="confirm-dialog-title" className="font-display text-2xl text-cream-50">
          {title}
        </h2>
        {description ? <div className="mt-3 text-sm leading-6 text-cream-300">{description}</div> : null}
        {children ? <div className="mt-5">{children}</div> : null}
        <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="primary" onClick={onConfirm} disabled={busy}>
            {busy ? 'Confirm in wallet…' : confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  )
}
