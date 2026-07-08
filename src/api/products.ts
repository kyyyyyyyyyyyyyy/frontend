import type { Product, CreateProductPayload, UpdateProductPayload } from '../types/product'
import { api } from '../config/api'

function normalize(product: any): Product {
  return {
    id: String(product.id ?? ''),
    name: String(product.name ?? ''),
    slug: String(product.slug ?? ''),
    description: product.description == null ? undefined : String(product.description),
    price: Number(product.price ?? 0),
    weight: product.weight == null ? undefined : Number(product.weight),
    variants: Array.isArray(product.variants)
      ? product.variants.map((v: any) => ({ name: String(v.name ?? ''), options: Array.isArray(v.options) ? v.options.map(String) : [] }))
      : undefined,
    image_urls: Array.isArray(product.image_urls)
      ? product.image_urls.map(String)
      : Array.isArray(product.imageUrls)
        ? product.imageUrls.map(String)
        : [],
    is_active: typeof product.is_active === 'boolean' ? String(product.is_active) : String(product.is_active ?? 'false'),
    created_at: product.created_at ? String(product.created_at) : undefined,
    updated_at: product.updated_at ? String(product.updated_at) : undefined
  }
}

export async function getProducts(): Promise<Product[]> {
  const { data } = await api.get('/products')
  const list = data?.success && Array.isArray(data.data) ? data.data : Array.isArray(data) ? data : data?.data ?? []
  return list.map(normalize)
}

export async function getProductById(id: string): Promise<Product> {
  const { data } = await api.get(`/products/${encodeURIComponent(id)}`)
  return normalize(data?.success ? data.data : data?.data ?? data)
}

export async function getProductBySlug(slug: string): Promise<Product> {
  const { data } = await api.get(`/products/slug/${encodeURIComponent(slug)}`)
  return normalize(data?.success ? data.data : data?.data ?? data)
}

export async function createProduct(payload: CreateProductPayload): Promise<Product> {
  const body: any = {
    name: payload.name,
    slug: payload.slug,
    description: payload.description,
    price: payload.price,
    weight: payload.weight,
    image_urls: payload.image_urls,
    isActive: payload.isActive
  }
  if (payload.variants && payload.variants.length) body.variants = payload.variants
  const { data } = await api.post('/products', body)
  return normalize(data?.success ? data.data : data?.data ?? data)
}

export async function updateProduct(id: string, payload: UpdateProductPayload): Promise<Product> {
  const body: any = {}
  if (payload.name != null) body.name = payload.name
  if (payload.slug != null) body.slug = payload.slug
  if (payload.description != null) body.description = payload.description
  if (payload.price != null) body.price = payload.price
  if (payload.weight != null) body.weight = payload.weight
  if (payload.image_urls) body.image_urls = payload.image_urls
  if (payload.variants != null) body.variants = payload.variants
  if (payload.isActive != null) body.isActive = payload.isActive
  const { data } = await api.patch(`/products/${encodeURIComponent(id)}`, body)
  return normalize(data?.success ? data.data : data?.data ?? data)
}

export async function deleteProduct(id: string): Promise<void> {
  await api.delete(`/products/${encodeURIComponent(id)}`)
}
