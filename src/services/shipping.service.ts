import axios from 'axios'

export const calculateDomesticCost = async (payload: {
  destination: string
  weight: number | string
  price?: string
}) => {
  const useProxy =
    (import.meta.env.VITE_USE_RAJAONGKIR_PROXY as string) === 'true'

  const relative = '/rajaongkir/api/v1/calculate/domestic-cost'
  const direct = 'https://rajaongkir.komerce.id/api/v1/calculate/domestic-cost'
  const url = useProxy ? relative : direct

  const apiKey =
    (import.meta.env.VITE_RAJAONGKIR_API_KEY as string) ||
    (import.meta.env.RAJAONGKIR_API_KEY as string) ||
    ''

  const headers: Record<string, string> = {
    'Content-Type': 'application/x-www-form-urlencoded',
  }

  if (apiKey) {
    headers.key = apiKey
  }

  const body = new URLSearchParams({
    origin: '45556', // Hardcode origin
    destination: String(payload.destination),
    weight: String(payload.weight),
    courier: 'jne', // Hardcode courier
    ...(payload.price ? { price: String(payload.price) } : {}),
  }).toString()

  try {
    const res = await axios.post(url, body, { headers })
    return res.data
  } catch (err) {
    // log axios response shape if available
    const e = err as { response?: { status?: number; data?: unknown } }
    console.log('Status:', e.response?.status)
    console.log('Response:', JSON.stringify(e.response?.data ?? null, null, 2))
    throw err
  }
}