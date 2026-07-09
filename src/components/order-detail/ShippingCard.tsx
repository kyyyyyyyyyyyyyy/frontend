import type { FC } from 'react'
import type { ShippingAddress } from '../../types/order'

interface ShippingCardProps {
  address: ShippingAddress
}

const ShippingCard: FC<ShippingCardProps> = ({ address }) => {
  return (
    <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm">
      <div className="flex items-center justify-between mb-lg">
        <h3 className="font-headline-md text-headline-md text-on-surface">Shipping Address</h3>
        <span className="material-symbols-outlined text-on-surface-variant">location_on</span>
      </div>
      <div className="p-md bg-surface-container-low rounded-xl mb-lg">
        <div className="flex flex-col gap-sm">
          <span className="text-body-md font-bold text-on-surface">{address.name}</span>
          <span className="text-body-md text-on-surface">{address.phone}</span>
          <div className="h-px bg-outline-variant w-full my-xs"></div>
          <span className="text-body-md text-on-surface-variant leading-relaxed">
            {address.address}<br />
            {address.city}, {address.state},<br />
            {address.postalCode}<br />
            {address.country}
          </span>
        </div>
      </div>
    </div>
  )
}

export default ShippingCard
