export interface ProductVariant {
  name: string
  options: string[]
}

export interface Product {
  id: string
  name: string
  slug: string
  description?: string
  price: number
  weight?: number
  image_urls: string[]
  variants?: ProductVariant[]
  is_active: string
  created_at?: string
  updated_at?: string
}

export interface CreateProductPayload {
  name: string
  slug: string
  description?: string
  price: number
  weight?: number
  image_urls: string[]
  variants?: ProductVariant[]
  isActive?: boolean
}

export interface UpdateProductPayload {
  name?: string
  slug?: string
  description?: string
  price?: number
  weight?: number
  image_urls?: string[]
  variants?: ProductVariant[]
  isActive?: boolean
}
