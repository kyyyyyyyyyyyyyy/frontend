import type { FC } from 'react'
import { getInitials } from '../../utils/format'

interface CustomerCardProps {
  name: string
  email: string
  phone: string
}

const CustomerCard: FC<CustomerCardProps> = ({ name, email, phone }) => {
  return (
    <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm">
      <div className="flex items-center justify-between mb-lg">
        <h3 className="font-headline-md text-headline-md text-on-surface">Customer</h3>
        <span className="material-symbols-outlined text-on-surface-variant">person</span>
      </div>
      <div className="flex items-center gap-md mb-xl">
        <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-lg">{getInitials(name)}</div>
        <div>
          <div className="text-body-lg font-bold text-on-surface">{name}</div>
          <div className="text-label-md text-on-surface-variant">Client since 2024</div>
        </div>
      </div>
      <div className="space-y-md">
        <div className="flex items-center gap-md p-md bg-surface-container-low rounded-lg group hover:bg-surface-container-high transition-all cursor-pointer">
          <span className="material-symbols-outlined text-primary">mail</span>
          <div>
            <div className="text-label-md text-on-surface-variant">Email</div>
            <div className="text-body-md font-medium">{email}</div>
          </div>
        </div>
        <div className="flex items-center gap-md p-md bg-surface-container-low rounded-lg group hover:bg-surface-container-high transition-all cursor-pointer">
          <span className="material-symbols-outlined text-primary">call</span>
          <div>
            <div className="text-label-md text-on-surface-variant">Phone</div>
            <div className="text-body-md font-medium">{phone}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CustomerCard
