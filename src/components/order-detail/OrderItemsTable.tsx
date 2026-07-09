import type { FC } from 'react'
import type { Product } from '../../types/product'
import type { OrderItem } from '../../types/order'
import { formatCurrency } from '../../utils/format'

interface OrderItemsTableProps {
  items: OrderItem[]
  shippingCost?: number
  subtotalAmount?: number
  totalAmount?: number
}

const OrderItemsTable: FC<OrderItemsTableProps> = ({ items, shippingCost = 0, subtotalAmount, totalAmount }) => {
  const displayedSubtotal = subtotalAmount ?? items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0)
  const displayedTotal = totalAmount ?? displayedSubtotal + shippingCost

  return (
    <div className="bg-surface-container-lowest rounded-xl border border-outline-variant overflow-hidden">
      <div className="p-lg border-b border-outline-variant bg-surface-container-low/50">
        <h3 className="font-headline-md text-headline-md text-on-surface">Order Items</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-container-low/30 border-b border-outline-variant">
            <tr>
              <th className="px-lg py-md text-label-md font-label-md text-on-surface-variant uppercase">Product</th>
              <th className="px-lg py-md text-label-md font-label-md text-on-surface-variant uppercase text-center">Quantity</th>
              <th className="px-lg py-md text-label-md font-label-md text-on-surface-variant uppercase text-right">Unit Price</th>
              <th className="px-lg py-md text-label-md font-label-md text-on-surface-variant uppercase text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {items.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-lg py-xl text-center text-on-surface-variant">No items found.</td>
              </tr>
            ) : (
              items.map((item, index) => {
                const product = item.product as Product | undefined
                const unitPrice = Number(item.unit_price || 0)
                const itemTotal = Number(item.total_price ?? unitPrice * item.quantity)
                const displayName = product?.name || item.product_name || 'Unknown product'
                const imageSrc = product?.image_urls?.[0] || ''
                return (
                  <tr key={`${item.product_id}-${index}`} className="hover:bg-surface-container-low transition-colors">
                    <td className="px-lg py-xl">
                      <div className="flex items-center gap-md">
                        <div className="w-16 h-16 rounded-lg bg-surface-container-high flex items-center justify-center text-primary-container overflow-hidden">
                          {imageSrc ? (
                            <img src={imageSrc} alt={displayName} className="w-full h-full object-cover rounded-lg" />
                          ) : (
                            <span className="material-symbols-outlined text-2xl">inventory_2</span>
                          )}
                        </div>
                        <div>
                          <div className="text-body-lg font-bold text-on-surface">{displayName}</div>
                          <div className="text-body-md text-on-surface-variant">Qty: {item.quantity}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-lg py-xl text-center text-body-lg font-medium">{item.quantity}</td>
                    <td className="px-lg py-xl text-right text-body-lg">{formatCurrency(unitPrice)}</td>
                    <td className="px-lg py-xl text-right text-body-lg font-bold text-primary">{formatCurrency(itemTotal)}</td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
      <div className="p-lg bg-surface-container-low/20">
        <div className="flex flex-col items-end gap-sm">
          <div className="flex justify-between w-full max-w-[320px]">
            <span className="text-body-md text-on-surface-variant">Subtotal</span>
            <span className="text-body-md font-medium">{formatCurrency(displayedSubtotal)}</span>
          </div>
          <div className="flex justify-between w-full max-w-[320px]">
            <span className="text-body-md text-on-surface-variant">Ongkos Kirim</span>
            <span className="text-body-md font-medium">{formatCurrency(shippingCost)}</span>
          </div>
          <div className="h-px w-full max-w-[320px] bg-outline-variant my-xs"></div>
          <div className="flex justify-between w-full max-w-[320px]">
            <span className="text-headline-md font-bold text-on-surface">Total Amount</span>
            <span className="text-headline-md font-bold text-primary">{formatCurrency(displayedTotal)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderItemsTable
