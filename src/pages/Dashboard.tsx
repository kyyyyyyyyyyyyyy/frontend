import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminPageHeader from '../components/layouts/AdminPageHeader'
import { useAuth } from '../context/AuthContext'
import { getOrders } from '../services/order.service'
import type { Order } from '../types/order'

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value)

const badgeStyles = (status: string) => {
  const lower = status.toLowerCase()
  if (lower.includes('paid') || lower.includes('completed') || lower.includes('delivered') || lower.includes('success')) {
    return 'bg-secondary-container text-on-secondary-container'
  }
  if (lower.includes('pending') || lower.includes('processing') || lower.includes('new') || lower.includes('awaiting')) {
    return 'bg-primary/10 text-primary'
  }
  if (lower.includes('failed') || lower.includes('cancel') || lower.includes('rejected')) {
    return 'bg-error/10 text-error'
  }
  return 'bg-surface-container-high text-on-surface-variant'
}

const statusLabel = (status: string) => status === 'Unknown' ? 'Unknown' : status

export default function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  useEffect(() => {
    const loadOrders = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await getOrders()
        setOrders(data)
      } catch (err: unknown) {
        setError('Unable to load orders. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    loadOrders()
  }, [])

  const orderStatuses = useMemo(() => {
    const statuses = new Set<string>()
    orders.forEach((order) => statuses.add(order.status || 'Unknown'))
    return ['All', ...Array.from(statuses).filter(Boolean)]
  }, [orders])

  const filteredOrders = useMemo(() => {
    const term = search.trim().toLowerCase()
    return orders.filter((order) => {
      const matchesSearch =
        !term ||
        order.order_number.toLowerCase().includes(term) ||
        order.customer_name.toLowerCase().includes(term) ||
        order.customer_email.toLowerCase().includes(term) ||
        order.customer_phone.toLowerCase().includes(term) ||
        order.shipping_address.toLowerCase().includes(term)

      const matchesStatus = statusFilter === 'All' || order.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [orders, search, statusFilter])

  const stats = useMemo(() => {
    const total = orders.length
    const revenue = orders.reduce((sum, order) => sum + (order.total_amount ?? 0), 0)
    const pending = orders.filter((order) => {
      const s = order.status.toLowerCase()
      return s.includes('pending') || s.includes('processing') || s.includes('awaiting')
    }).length
    const completed = orders.filter((order) => {
      const s = order.status.toLowerCase()
      return s.includes('complete') || s.includes('paid') || s.includes('delivered') || s.includes('success')
    }).length
    return { total, revenue, pending, completed }
  }, [orders])

  const onLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-surface">
      <AdminPageHeader
        title="Dashboard"
        subtitle="Overview"
        breadcrumb={[
          { label: 'Dashboard' }
        ]}
        extra={(
          <div className="rounded-full bg-surface-container-lowest px-sm py-2 text-sm text-on-surface-variant">
            Signed in as <span className="font-semibold text-on-surface">{user?.email || 'Unknown'}</span>
          </div>
        )}
        actions={(
          <button onClick={onLogout} className="inline-flex items-center gap-xs rounded-full border border-outline-variant bg-surface-container-low py-3 px-lg text-sm font-semibold text-on-surface transition hover:bg-surface-container-high active:scale-[0.98]">
            Logout
          </button>
        )}
        navItems={[
          { label: 'Orders', to: '/app/dashboard' },
          { label: 'Products', to: '/app/products' }
        ]}
      />

      <main className="w-full p-gutter space-y-lg">
        <section className="grid grid-cols-1 md:grid-cols-4 gap-md">
          <div className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-lg shadow-sm">
            <p className="font-label-md text-on-surface-variant uppercase tracking-[0.2em]">Total Orders</p>
            <p className="mt-sm font-headline-lg text-headline-lg">{stats.total}</p>
          </div>
          <div className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-lg shadow-sm">
            <p className="font-label-md text-on-surface-variant uppercase tracking-[0.2em]">Total Revenue</p>
            <p className="mt-sm font-headline-lg text-headline-lg">{formatCurrency(stats.revenue)}</p>
          </div>
          <div className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-lg shadow-sm">
            <p className="font-label-md text-on-surface-variant uppercase tracking-[0.2em]">Pending Orders</p>
            <p className="mt-sm font-headline-lg text-headline-lg">{stats.pending}</p>
          </div>
          <div className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-lg shadow-sm">
            <p className="font-label-md text-on-surface-variant uppercase tracking-[0.2em]">Completed Orders</p>
            <p className="mt-sm font-headline-lg text-headline-lg">{stats.completed}</p>
          </div>
        </section>

        <section className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-lg shadow-sm">
          <div className="flex flex-col gap-md md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-headline-md text-headline-md">Order Management</h2>
              <p className="text-on-surface-variant">Track orders in real time, search across customers, and filter by status.</p>
            </div>
            <div className="grid grid-cols-1 gap-sm sm:grid-cols-2">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search orders, customers, or addresses"
                className="w-full rounded-lg border border-outline-variant bg-surface px-md py-sm text-body-md outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-lg border border-outline-variant bg-surface px-md py-sm text-body-md outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                {orderStatuses.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-lg overflow-x-auto rounded-3xl border border-outline-variant bg-surface p-0">
            <table className="min-w-full border-collapse text-left">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th className="px-lg py-md font-label-md text-on-surface-variant uppercase tracking-wider">Order</th>
                  <th className="px-lg py-md font-label-md text-on-surface-variant uppercase tracking-wider">Customer</th>
                  <th className="px-lg py-md font-label-md text-on-surface-variant uppercase tracking-wider">Status</th>
                  <th className="px-lg py-md font-label-md text-on-surface-variant uppercase tracking-wider">Total</th>
                  <th className="px-lg py-md font-label-md text-on-surface-variant uppercase tracking-wider">Created</th>
                  <th className="px-lg py-md font-label-md text-on-surface-variant uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40">
                {loading && (
                  <tr>
                    <td colSpan={6} className="px-lg py-md text-center text-on-surface-variant">Loading orders…</td>
                  </tr>
                )}
                {error && !loading && (
                  <tr>
                    <td colSpan={6} className="px-lg py-md text-center text-error">{error}</td>
                  </tr>
                )}
                {!loading && !error && filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-lg py-md text-center text-on-surface-variant">No orders found.</td>
                  </tr>
                )}
                {!loading && !error && filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-surface-container-low transition-colors">
                    <td className="px-lg py-md">
                      <div className="font-semibold text-on-surface">{order.order_number || order.id}</div>
                      <div className="text-label-md text-on-surface-variant">{order.courier || 'No courier'}</div>
                    </td>
                    <td className="px-lg py-md">
                      <div className="font-semibold text-on-surface">{order.customer_name || 'Unknown'}</div>
                      <div className="text-label-md text-on-surface-variant">{order.customer_email || order.customer_phone || '—'}</div>
                    </td>
                    <td className="px-lg py-md">
                      <span className={`inline-flex items-center rounded-full px-sm py-1 text-[12px] font-semibold uppercase tracking-[0.18em] ${badgeStyles(order.status)}`}>
                        {statusLabel(order.status)}
                      </span>
                    </td>
                    <td className="px-lg py-md font-semibold text-primary">{formatCurrency(order.total_amount)}</td>
                    <td className="px-lg py-md text-on-surface-variant">{order.created_at || '—'}</td>
                    <td className="px-lg py-md text-right">
                      <button
                        onClick={() => navigate(`/app/dashboard/orders/${order.id}`)}
                        className="rounded-lg border border-outline-variant px-sm py-2 text-sm text-on-surface-variant hover:bg-surface-container-low transition-colors"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-md flex flex-col gap-sm sm:flex-row sm:items-center sm:justify-between">
            <p className="text-label-md text-on-surface-variant">Showing {filteredOrders.length} of {orders.length} orders</p>
            <button onClick={() => { setStatusFilter('All'); setSearch('') }} className="rounded-lg border border-outline-variant px-md py-sm text-sm hover:bg-surface-container-low transition-colors">Reset filters</button>
          </div>
        </section>
      </main>
    </div>
  )
}
