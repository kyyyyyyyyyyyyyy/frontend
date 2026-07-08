export interface ShippingOption {
  courier: string
  service: string
  description?: string
  cost: number
  etd?: string
}
export interface CourierOption {
  courier: string
  service: string
  description?: string
  cost: number
  etd?: string
  [key: string]: any
}
