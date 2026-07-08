import axios from 'axios'
import { api } from '../config/api'

export const searchAreas = async (baseUrl: string | undefined, input: string) => {
  // support VITE_BITESHIP_BASE_URL or BITESHIP_BASE_URL (provided .env)
  const biteshipEnv = (import.meta.env.VITE_BITESHIP_BASE_URL as string) || (import.meta.env.BITESHIP_BASE_URL as string) || ''
  const host = (baseUrl || biteshipEnv || api.defaults.baseURL || '').replace(/\/$/, '')
  const encoded = String(input || '').trim().split(' ').join('+')
  // If base host already contains /v1, avoid duplicating it
  const prefix = host.includes('/v1') ? '' : '/v1'
  const url = `${host}${prefix}/maps/areas?countries=ID&input=${encoded}&type=single`

  // Prepare headers: support VITE_BITESHIP_API_KEY or BITESHIP_API_KEY
  const apiKey = (import.meta.env.VITE_BITESHIP_API_KEY as string) || (import.meta.env.BITESHIP_API_KEY as string) || ''
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (apiKey) {
    // use Authorization Bearer only; some hosts reject custom headers like x-api-key in CORS preflight
    headers.Authorization = `Bearer ${apiKey}`
  }

  const res = await axios.get(url, { headers })
  const payload = res.data ?? res

  // normalize into array of area items
  const list = payload?.data ?? payload?.results ?? payload?.areas ?? payload ?? []

  const arr = Array.isArray(list) ? list : (Array.isArray(list?.items) ? list.items : [])

  const normalize = (it: any) => ({
    id: it.id ?? it.areaId ?? it.area_id ?? it.area_idd ?? it.uuid ?? it.code ?? it._id ?? String(it.id || it.areaId || it.code || ''),
    name: it.name ?? it.displayName ?? it.address ?? it.short_name ?? it.full_name ?? it.label ?? it.title ?? it.address_name ?? '',
    district: it.district ?? it.kecamatan ?? it.subdistrict ?? it.sub_district ?? it.subdistrict_name ?? '',
    city: it.city ?? it.kabupaten ?? it.regency ?? it.city_name ?? it.city_name ?? '',
    province: it.province ?? it.state ?? it.province_name ?? it.region ?? '',
    postal: it.postal ?? it.postalCode ?? it.postal_code ?? it.zip ?? '' ,
    raw: it
  })

  return arr.map(normalize)
}
