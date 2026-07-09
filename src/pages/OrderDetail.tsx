import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getOrderById } from '../services/order.service'
import { createTransaction } from '../services/payment.service'
import type { Order } from '../types/order'
import { formatCurrency, formatDate } from '../utils/format'
import StatusBadge from '../components/StatusBadge'
import AdminPageHeader from '../components/layouts/AdminPageHeader'
import OrderHistoryCard from '../components/order-detail/OrderHistoryCard'
import OrderItemsTable from '../components/order-detail/OrderItemsTable'
import CustomerCard from '../components/order-detail/CustomerCard'
import ShippingCard from '../components/order-detail/ShippingCard'
import MetadataCard from '../components/order-detail/MetadataCard'

function buildAddress(address: any) {
  if (!address) {
    return {
      name: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      postalCode: '',
      country: ''
    }
  }

  return {
    name: String(address.name ?? ''),
    phone: String(address.phone ?? ''),
    address: String(address.address ?? ''),
    city: String(address.city ?? ''),
    state: String(address.state ?? ''),
    postalCode: String(address.postalCode ?? address.postal_code ?? ''),
    country: String(address.country ?? '')
  }
}

export default function OrderDetail() {
  const { id } = useParams<{ id?: string }>()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    if (!id) {
      setError('Order ID is missing.')
      setLoading(false)
      return
    }

    const loadOrder = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await getOrderById(id)
        setOrder(data)
      } catch (err: unknown) {
        setError('Could not load the order. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    loadOrder()
  }, [id])

  const shippingAddress = useMemo(() => {
    return buildAddress(order?.shipping_address_object ?? (order?.raw as any)?.shippingAddress ?? (order?.raw as any)?.shipping_address)
  }, [order])

  const orderItems = order?.items?.length
    ? order.items
    : order?.product
      ? [
          {
            product_id: order.product.id,
            product_name: order.product.name,
            quantity: order.quantity ?? 1,
            unit_price: Number(order.product.price ?? 0),
            total_price: Number(order.total_amount ?? 0),
            product: order.product
          }
        ]
      : []
  const paymentAvailable = Boolean(order?.payment_url || order?.snap_token)
  const handleOpenPayment = async () => {
    if (!order) return
    if (order.payment_url) {
      window.open(order.payment_url, '_blank')
      return
    }

    setActionLoading(true)
    try {
      const res = await createTransaction(order.id)
      const redirect = res.data?.data?.redirectUrl ?? res.data?.data?.token
      if (redirect) {
        window.open(String(redirect), '_blank')
      } else {
        setError('Payment link could not be created.')
      }
    } catch {
      setError('Payment action failed. Please try again.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleCopyToken = () => {
    // intentionally no UI state for copy feedback yet
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <AdminPageHeader
        title={order?.order_number ? `Order ${order.order_number}` : `Order ${order?.id ?? ''}`}
        subtitle="Order details"
        breadcrumb={[
          { label: 'Dashboard', to: '/app/dashboard' },
          { label: 'Orders', to: '/app/dashboard' },
          { label: order?.order_number ?? `Order ${order?.id ?? ''}` }
        ]}
        extra={order ? <StatusBadge status={order.status} /> : null}
        actions={(
          <>
            <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest px-lg py-sm text-sm text-on-surface-variant">
              Created {order ? formatDate(order.created_at) : '—'}
            </div>
            <button
              type="button"
              onClick={handleOpenPayment}
              disabled={!paymentAvailable || actionLoading}
              className="inline-flex items-center gap-xs rounded-full bg-primary px-lg py-3 text-sm font-semibold text-on-primary shadow-sm transition hover:bg-primary-contrast disabled:cursor-not-allowed disabled:opacity-50"
            >
              {actionLoading ? 'Opening payment…' : order?.payment_url ? 'Open Payment' : 'Create payment'}
            </button>
          </>
        )}
        navItems={[
          { label: 'Order Info', to: `/app/dashboard/orders/${id}` },
          { label: 'Customer', to: `/app/dashboard/orders/${id}#customer` },
          { label: 'Shipping', to: `/app/dashboard/orders/${id}#shipping` }
        ]}
      />

      <main className="mx-auto max-w-[1440px] space-y-lg px-md py-lg">
        {loading ? (
          <div className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-16 text-center text-on-surface-variant">Loading order…</div>
        ) : error ? (
          <div className="rounded-3xl border border-error bg-error-container/10 p-8 text-center text-error">{error}</div>
        ) : !order ? (
          <div className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-8 text-center text-on-surface-variant">Order not found.</div>
        ) : (
          <div className="grid grid-cols-1 gap-lg xl:grid-cols-[1.5fr_0.9fr]">
            <section className="space-y-lg">
              <div className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-lg shadow-sm">
                <div className="grid gap-lg md:grid-cols-2">
                  <div className="space-y-md">
                    <div className="text-label-md text-on-surface-variant uppercase tracking-[0.24em]">Order information</div>
                    <div className="grid gap-sm sm:grid-cols-2">
                      <div className="rounded-2xl border border-outline-variant bg-surface p-md">
                        <p className="text-label-md text-on-surface-variant">Order number</p>
                        <p className="font-semibold text-on-surface">{order.order_number || order.id}</p>
                      </div>
                      <div className="rounded-2xl border border-outline-variant bg-surface p-md">
                        <p className="text-label-md text-on-surface-variant">Invoice</p>
                        <p className="font-semibold text-on-surface">{order.invoice_number || 'N/A'}</p>
                      </div>
                      <div className="rounded-2xl border border-outline-variant bg-surface p-md">
                        <p className="text-label-md text-on-surface-variant">Status</p>
                        <p className="font-semibold text-on-surface">{order.status || 'Unknown'}</p>
                      </div>
                      <div className="rounded-2xl border border-outline-variant bg-surface p-md">
                        <p className="text-label-md text-on-surface-variant">Items</p>
                        <p className="font-semibold text-on-surface">{order.items_count ?? orderItems.length}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col justify-between gap-md rounded-3xl border border-outline-variant bg-surface p-lg">
                    <div>
                      <p className="text-label-md text-on-surface-variant uppercase tracking-[0.24em]">Order summary</p>
                      <div className="mt-lg space-y-sm">
                        <div className="flex items-center justify-between gap-2 text-body-md text-on-surface-variant">
                          <span>Subtotal</span>
                          <span>{formatCurrency(order.subtotal_amount)}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-body-md text-on-surface-variant">
                          <span>Ongkos Kirim</span>
                          <span>{formatCurrency(order.shipping_cost)}</span>
                        </div>
                        <div className="h-px bg-outline-variant my-sm" />
                        <div className="flex items-center justify-between gap-2 text-headline-md font-semibold">
                          <span>Total</span>
                          <span>{formatCurrency(order.total_amount)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-outline-variant bg-surface p-md">
                      <p className="text-label-md text-on-surface-variant uppercase tracking-[0.24em]">Courier</p>
                      <p className="font-semibold text-on-surface">{order.courier || 'Not assigned'}</p>
                    </div>
                  </div>
                </div>
              </div>

              <OrderItemsTable
                items={orderItems}
                shippingCost={order.shipping_cost}
                subtotalAmount={order.subtotal_amount}
                totalAmount={order.total_amount}
              />
            </section>

            <aside className="space-y-lg">
              <div className="space-y-lg">
                <CustomerCard name={order.customer_name || 'Unknown customer'} email={order.customer_email || '—'} phone={order.customer_phone || '—'} />
                <ShippingCard address={shippingAddress} />
                <MetadataCard snapToken={order.snap_token ?? null} onCopy={handleCopyToken} />
              </div>
              <OrderHistoryCard currentStatus={order.status} />
            </aside>
          </div>
        )}
      </main>
    </div>
  )
}
