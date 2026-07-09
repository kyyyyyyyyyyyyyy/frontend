import type { FC } from 'react'

interface OrderHistoryCardProps {
  currentStatus: string
}

const timelineSteps = [
  { key: 'pending', label: 'Pending' },
  { key: 'waiting_payment', label: 'Waiting Payment' },
  { key: 'paid', label: 'Paid' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' }
]

const normalize = (status: string) => status.trim().toLowerCase().replace(/\s+/g, '_')

const OrderHistoryCard: FC<OrderHistoryCardProps> = ({ currentStatus }) => {
  const activeKey = normalize(currentStatus)
  const activeIndex = timelineSteps.findIndex((step) => step.key === activeKey)

  return (
    <div className="glass-card rounded-xl p-lg bg-gradient-to-br from-surface-container-lowest to-surface-container-low">
      <div className="flex items-center gap-sm mb-md text-primary">
        <span className="material-symbols-outlined">history</span>
        <h4 className="font-label-md text-label-md uppercase font-bold tracking-widest">Order History</h4>
      </div>
      <ul className="space-y-lg relative before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-outline-variant">
        {timelineSteps.map((step, index) => {
          const beforeActive = activeIndex === -1 ? false : index < activeIndex
          const isActive = index === activeIndex
          return (
            <li key={step.key} className="relative pl-lg">
              <div className={`absolute left-0 top-1.5 w-4 h-4 rounded-full ${isActive ? 'bg-primary ring-4 ring-primary-container/20' : beforeActive ? 'bg-secondary-container' : 'bg-outline-variant'}`}></div>
              <div className="text-label-md font-bold">{step.label}</div>
              <div className="text-body-md text-on-surface-variant">
                {isActive ? 'Current stage' : beforeActive ? 'Completed' : 'Upcoming'}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default OrderHistoryCard
