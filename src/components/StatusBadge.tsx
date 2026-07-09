import type { FC } from 'react'

const badgeMap: Record<string, { label: string; classes: string }> = {
  pending: { label: 'Pending', classes: 'bg-error-container text-on-error-container' },
  waiting_payment: { label: 'Waiting Payment', classes: 'bg-error-container text-on-error-container' },
  processing: { label: 'Processing', classes: 'bg-tertiary-fixed text-on-surface' },
  paid: { label: 'Paid', classes: 'bg-primary-fixed text-on-surface' },
  shipped: { label: 'Shipped', classes: 'bg-secondary-container text-on-secondary-container' },
  delivered: { label: 'Delivered', classes: 'bg-primary-container text-on-primary-container' },
  cancelled: { label: 'Cancelled', classes: 'bg-surface-container-high text-on-surface-variant' }
}

interface StatusBadgeProps {
  status: string
}

const normalizeStatus = (status: string) => status.trim().toLowerCase().replace(/\s+/g, '_')

const StatusBadge: FC<StatusBadgeProps> = ({ status }) => {
  const key = normalizeStatus(status)
  const badge = badgeMap[key] ?? { label: status || 'Unknown', classes: 'bg-surface-container-high text-on-surface-variant' }

  return (
    <span className={`inline-flex items-center rounded-full px-sm py-1 text-[12px] font-semibold uppercase tracking-[0.18em] ${badge.classes}`}>
      {badge.label}
    </span>
  )
}

export default StatusBadge
