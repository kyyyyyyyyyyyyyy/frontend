export interface PaymentData {
  token?: string
  redirectUrl?: string
}

export interface PaymentResponse {
  success: boolean
  data: PaymentData
  message?: string
}
