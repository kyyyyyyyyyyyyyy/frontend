import { api } from '../config/api'
import type { AxiosResponse } from 'axios'

export const createOrder = async (payload: any): Promise<AxiosResponse<any>> => {
  const res = await api.post('/orders', payload)
  return res
}
