import { api } from '../config/api'
import type { AxiosOrderResponse, OrderRequestPayload } from '../types/order'

export const createOrder = async (payload: OrderRequestPayload): Promise<AxiosOrderResponse> => {
  const res = await api.post('/orders', payload)
  return res
}
