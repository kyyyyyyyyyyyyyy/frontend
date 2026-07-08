export interface CourierOption {
  courier: string
  service: string
  description?: string
  cost: number
  etd?: string
  [key: string]: any
}
