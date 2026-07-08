import type { AxiosResponse } from 'axios'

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
