import { api } from '../config/api'
import type { AxiosResponse } from 'axios'

export const createTransaction = async (orderId: string): Promise<AxiosResponse<any>> => {
  const res = await api.post(`/payments/${orderId}/transactions`)
  return res
}
