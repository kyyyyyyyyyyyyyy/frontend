import type { AxiosResponse } from 'axios'
import type { Product } from './product'

export interface ShippingAddress {
  name: string
  phone: string
  address: string
  city: string
  state: string
  postalCode: string
  country: string
}

export interface OrderRequestPayload {
  productId: string
  quantity: number
  customerName: string
  customerEmail: string
  customerPhone: string
  shippingAddress: ShippingAddress
  shippingCost: number
}

export interface OrderProduct extends Product {
  imageUrls?: string[]
}

export interface OrderResponseData {
  id: string
}

export interface OrderResponse {
  success: boolean
  data: OrderResponseData
  message?: string
}

export type AxiosOrderResponse = AxiosResponse<OrderResponse>

export interface OrderItem {
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
  total_price: number
  product?: Product
  raw?: unknown
}

export interface Order {
  id: string
  order_number: string
  status: string
  payment_status: string
  customer_name: string
  customer_email: string
  customer_phone: string
  shipping_address: string
  shipping_address_object?: ShippingAddress
  courier: string
  shipping_cost: number
  subtotal_amount: number
  total_amount: number
  items_count: number
  items?: OrderItem[]
  product?: OrderProduct
  quantity?: number
  snap_token?: string
  payment_url?: string
  invoice_number?: string
  created_at: string
  updated_at: string
  raw?: unknown
}
