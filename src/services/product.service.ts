import { api } from '../config/api'
import type { Product } from '../types/product'

const normalizeProduct = (raw: any): Product => {
  const d = raw || {}
  return {
    id: d.id || d.uuid || '',
    name: d.name || d.title || '',
    slug: d.slug || '',
    description: d.description || d.desc || '',
    price: Number(d.price ?? d.amount ?? 0),
    weight: d.weight ?? d.gram ?? 0,
    image_urls: d.imageUrls ?? d.images ?? d.image_urls ?? [],
    variants: Array.isArray(d.variants) ? d.variants.map((v: any) => ({ name: v.name, options: v.options })) : undefined,
    is_active: d.isActive ?? d.is_active ?? 'true',
    created_at: d.createdAt ?? d.created_at,
    updated_at: d.updatedAt ?? d.updated_at
  }
}

export const getProductBySlug = async (slug: string): Promise<Product> => {
  const res = await api.get(`/products/slug/${slug}`)
  const payload = res.data?.data ?? res.data ?? res
  return normalizeProduct(payload)
}
