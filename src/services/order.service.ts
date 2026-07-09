import { api } from '../config/api'
import type { AxiosResponse } from 'axios'
import type { AxiosOrderResponse, Order, OrderItem, OrderProduct, OrderRequestPayload, ShippingAddress } from '../types/order'

export const createOrder = async (payload: OrderRequestPayload): Promise<AxiosOrderResponse> => {
  const res = await api.post('/orders', payload)
  return res
}

const normalizeShippingAddress = (value: any): ShippingAddress | undefined => {
  if (!value) return undefined
  if (typeof value === 'string') {
    return {
      name: '',
      phone: '',
      address: String(value),
      city: '',
      state: '',
      postalCode: '',
      country: ''
    }
  }

  return {
    name: String(value.name ?? value.full_name ?? ''),
    phone: String(value.phone ?? value.phoneNumber ?? ''),
    address: String(value.address ?? value.street ?? value.address_line1 ?? ''),
    city: String(value.city ?? value.city_name ?? value.subdistrict ?? ''),
    state: String(value.state ?? value.province ?? value.region ?? ''),
    postalCode: String(value.postalCode ?? value.zip ?? value.postal_code ?? ''),
    country: String(value.country ?? value.country_name ?? '')
  }
}

const normalizeProduct = (raw: any): OrderProduct => {
  const d = raw ?? {}
  return {
    id: String(d.id ?? d.productId ?? ''),
    name: String(d.name ?? d.title ?? ''),
    slug: String(d.slug ?? ''),
    description: d.description == null ? undefined : String(d.description),
    price: Number(d.price ?? d.amount ?? 0),
    weight: d.weight == null ? undefined : Number(d.weight),
    image_urls: Array.isArray(d.image_urls)
      ? d.image_urls.map(String)
      : Array.isArray(d.imageUrls)
        ? d.imageUrls.map(String)
        : [],
    variants: Array.isArray(d.variants)
      ? d.variants.map((v: any) => ({ name: String(v.name ?? ''), options: Array.isArray(v.options) ? v.options.map(String) : [] }))
      : undefined,
    is_active: String(d.isActive ?? d.is_active ?? 'true'),
    created_at: d.createdAt ?? d.created_at,
    updated_at: d.updatedAt ?? d.updated_at
  }
}

const normalizeOrderItem = (item: any, product?: OrderProduct): OrderItem => {
  const unit_price = Number(item.unit_price ?? item.price ?? item.amount ?? item.price_per_item ?? product?.price ?? 0)
  const quantity = Number(item.quantity ?? item.qty ?? item.qty_ordered ?? item.count ?? 0)
  return {
    product_id: String(item.product_id ?? item.productId ?? item.id ?? item.product?.id ?? product?.id ?? ''),
    product_name: String(item.product_name ?? item.name ?? item.title ?? item.product?.name ?? product?.name ?? ''),
    quantity,
    unit_price,
    total_price: Number(item.total_price ?? item.total ?? unit_price * quantity),
    product,
    raw: item
  }
}

const normalizeOrder = (raw: any): Order => {
  const d = raw ?? {}
  const product = d.product ? normalizeProduct(d.product) : undefined
  const items = Array.isArray(d.items)
    ? d.items
    : Array.isArray(d.orderItems)
      ? d.orderItems
      : Array.isArray(d.line_items)
        ? d.line_items
        : []

  const normalizedItems = Array.isArray(items)
    ? items.map((item) => normalizeOrderItem(item, product))
    : []

  if (!normalizedItems.length && product && d.quantity != null) {
    normalizedItems.push(
      normalizeOrderItem(
        { quantity: d.quantity, total_price: d.totalAmount ?? d.total ?? product.price * d.quantity, product_id: product.id, product_name: product.name },
        product
      )
    )
  }

  return {
    id: String(d.id ?? d.order_id ?? d._id ?? d.uuid ?? ''),
    order_number: String(d.orderCode ?? d.order_code ?? d.orderNumber ?? d.code ?? '').trim(),
    status: String(d.status ?? d.order_status ?? d.status_label ?? 'Unknown'),
    payment_status: String(d.payment_status ?? d.paymentStatus ?? d.payment_state ?? d.payment_status ?? 'Unknown'),
    customer_name: String(d.customerName ?? d.customer_name ?? d.customer?.name ?? d.customer?.full_name ?? ''),
    customer_email: String(d.customerEmail ?? d.customer_email ?? d.customer?.email ?? ''),
    customer_phone: String(d.customerPhone ?? d.customer_phone ?? d.customer?.phone ?? ''),
    shipping_address: String(
      d.shippingAddress?.address ?? d.shippingAddress ?? d.shipping_address?.address ?? d.shipping_address ?? d.delivery_address ?? d.address ?? ''
    ),
    shipping_address_object: normalizeShippingAddress(d.shippingAddress ?? d.shipping_address ?? d.delivery_address ?? d.address ?? d.customer?.address),
    courier: String(d.courier ?? d.shipping_courier ?? d.shipping?.courier ?? ''),
    shipping_cost: Number(d.shipping_cost ?? d.shippingCost ?? d.delivery_fee ?? d.shipping_fee ?? 0),
    total_amount: Number(parseFloat(d.totalAmount ?? d.total ?? d.grandTotal ?? d.order_total ?? 0) || 0),
    subtotal_amount: Number(
      d.subtotal_amount ??
      d.subtotal ??
      d.items_total ??
      (normalizedItems.length ? normalizedItems.reduce((sum, item) => sum + item.unit_price * item.quantity, 0) : undefined) ??
      (product && d.quantity != null ? product.price * Number(d.quantity) : 0)
    ),
    items_count: Number(d.quantity ?? d.item_count ?? d.items_count ?? (normalizedItems.length ? normalizedItems.reduce((sum, item) => sum + item.quantity, 0) : 0)),
    items: normalizedItems,
    product,
    quantity: Number(d.quantity ?? 0),
    snap_token: String(d.snap_token ?? d.snapToken ?? d.paymentToken ?? d.token ?? ''),
    payment_url: String(d.payment_url ?? d.paymentUrl ?? d.redirect_url ?? d.redirectUrl ?? d.snap_url ?? d.snapUrl ?? ''),
    invoice_number: String(d.invoice_number ?? d.invoiceNo ?? d.invoice ?? ''),
    created_at: String(d.createdAt ?? d.created_at ?? d.created ?? ''),
    updated_at: String(d.updatedAt ?? d.updated_at ?? d.updated ?? ''),
    raw: d
  }
}

export const getOrders = async (): Promise<Order[]> => {
  const res: AxiosResponse = await api.get('/orders')
  const payload = res.data?.data ?? res.data
  const rows = Array.isArray(payload) ? payload : Array.isArray(payload?.orders) ? payload.orders : []
  return rows.map(normalizeOrder)
}

export const getOrderById = async (id: string): Promise<Order> => {
  const res: AxiosResponse = await api.get(`/orders/${encodeURIComponent(id)}`)
  const payload = res.data?.data ?? res.data
  return normalizeOrder(payload)
}
