import { api } from '../config/api'
import type { AxiosResponse } from 'axios'
import type { PaymentResponse } from '../types/payment'

export const createTransaction = async (orderId: string): Promise<AxiosResponse<PaymentResponse>> => {
  const res = await api.post(`/payments/${orderId}/transactions`)
  return res
}
