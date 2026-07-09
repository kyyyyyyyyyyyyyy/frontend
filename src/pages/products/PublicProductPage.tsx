import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import useDebounce from '../../hooks/useDebounce'
import { getProductBySlug } from '../../services/product.service'
import { searchAreas } from '../../services/maps.service'
import { calculateDomesticCost } from '../../services/shipping.service'
import axios from 'axios'
import { createOrder } from '../../services/order.service'
import { createTransaction } from '../../services/payment.service'
import { formatCurrency } from '../../utils/format'
import type { Product } from '../../types/product'
import type { AreaItem } from '../../types/maps'
import type { OrderRequestPayload } from '../../types/order'
import type { ShippingOption } from '../../types/shipping'

export default function PublicProductPage() {
  const { slug } = useParams()
  const [product, setProduct] = useState<Product | null>(null)
  const [loadingProduct, setLoadingProduct] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [selectedImage, setSelectedImage] = useState<string | null>(null)

  // variants
  const [selectedVariant, setSelectedVariant] = useState<Record<string, string>>({})

  // address search
  const [addressKeyword, setAddressKeyword] = useState('')
  const debouncedKeyword = useDebounce(addressKeyword, 300)
  const [addressSuggestions, setAddressSuggestions] = useState<AreaItem[]>([])
  const [addressLoading, setAddressLoading] = useState(false)
  const [addressError, setAddressError] = useState<string | null>(null)
  const [selectedArea, setSelectedArea] = useState<AreaItem | null>(null)
  const [isFocused, setIsFocused] = useState(false)
  const [focusedIndex, setFocusedIndex] = useState(-1)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const rootRef = useRef<HTMLDivElement | null>(null)

  // shipping
  const [shippingLoading, setShippingLoading] = useState(false)
  const [selectedShipping, setSelectedShipping] = useState<ShippingOption | null>(null)

  // checkout / customer
  const [customerForm, setCustomerForm] = useState({
    name: '',
    email: '',
    phone: '',
    details: '',
    postalCode: '',
    city: '',
    province: '',
    country: 'Indonesia'
  })

  const extractErrorMessage = (err: unknown) => {
    if (!err) return 'Unknown error'
    if (typeof err === 'string') return err
    if (err instanceof Error) return err.message
    try {
      const e = err as { response?: { data?: { message?: string } } }
      return e?.response?.data?.message ?? JSON.stringify(e)
    } catch {
      return String(err)
    }
  }
  const [checkoutLoading, setCheckoutLoading] = useState(false)

  useEffect(() => {
    if (!slug) return
    let mounted = true
    const load = async () => {
      setLoadingProduct(true)
      setError(null)
      try {
        const res = await getProductBySlug(slug)
        if (!mounted) return
        setProduct(res)
        setSelectedImage(res.image_urls?.[0] ?? null)
      } catch (err) {
        const msg = extractErrorMessage(err)
        if (mounted) setError(msg || 'Failed to load product')
      } finally {
        if (mounted) setLoadingProduct(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [slug])

  // address search effect
  useEffect(() => {
    const baseUrl = (import.meta.env.VITE_BITESHIP_BASE_URL as string) || (import.meta.env.BITESHIP_BASE_URL as string) || import.meta.env.VITE_MAPS_BASE_URL || import.meta.env.VITE_API_BASE_URL || ''
    if (!debouncedKeyword || debouncedKeyword.trim().length < 2) {
      setAddressSuggestions([])
      setAddressError(null)
      return
    }
    // if an area is already selected, skip searching
    if (selectedArea) return
    setAddressLoading(true)
    setAddressError(null)
    ;(async () => {
      try {
        const res = await searchAreas(baseUrl, debouncedKeyword)
        const items = res ?? []
        const arr = Array.isArray(items) ? items : []
        setAddressSuggestions(arr)
        if (arr.length === 0) setAddressError('No results found')
      } catch (err) {
        setAddressSuggestions([])
        setAddressError(extractErrorMessage(err) || 'Failed to search address')
      } finally {
        setAddressLoading(false)
      }
    })()
  }, [debouncedKeyword, selectedArea])

  // keyboard navigation for suggestions
  const isOpen = isFocused && addressKeyword.trim().length >= 2 && addressSuggestions.length > 0 && !addressLoading && !selectedArea

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setFocusedIndex((i) => Math.min(i + 1, addressSuggestions.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setFocusedIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (focusedIndex >= 0 && addressSuggestions[focusedIndex]) selectArea(addressSuggestions[focusedIndex])
    } else if (e.key === 'Escape') {
      setIsFocused(false)
    }
  }

  // click-outside to close suggestions
  useEffect(() => {
    const handler = (ev: MouseEvent) => {
      const node = rootRef.current
      if (!node) return
      const target = ev.target as Node | null
      if (target && !node.contains(target)) setIsFocused(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const selectArea = (area: AreaItem) => {
    setSelectedArea(area)
    setAddressKeyword(`${area.name}, ${area.district ?? ''} ${area.city ?? ''}`)
    // hide suggestions and stop search
    setIsFocused(false)
    setAddressSuggestions([])
    setFocusedIndex(-1)
    // fill postal and city/province
    setCustomerForm((f) => ({ ...f, postalCode: (area.postal ?? ''), city: area.city ?? '', province: area.province ?? '' }))
    // trigger shipping
    calculateShipping(area)
  }

  const calculateShipping = async (area: AreaItem) => {
    if (!product) return
    if (!area.postal) {
      setError('Selected area has no postal code')
      return
    }
    setShippingLoading(true)
    setSelectedShipping(null)
    try {
      // Rajaongkir expects: origin, destination, weight, courier
      const payload = {
        origin: '45556',
        destination: area.postal,
        weight: product.weight ?? 1000,
        courier: 'jne'
      }

      const res = await calculateDomesticCost(payload)
      const data = res ?? {}

      // Normalize Rajaongkir example response: { meta, data: [ { name, code, service, description, cost, etd } ] }
      let options: ShippingOption[] = []
      const results = data?.data ?? data?.results ?? data
      if (Array.isArray(results) && results.length > 0) {
        const firstResult = results[0] as Record<string, unknown>
        const firstCost = firstResult['cost']
        const asArray = results as Array<Record<string, unknown>>

        const extractNumber = (v: unknown): number => {
          if (typeof v === 'number') return v
          if (typeof v === 'string') {
            const n = Number(v)
            return Number.isNaN(n) ? 0 : n
          }
          if (Array.isArray(v) && v.length > 0) {
            const first = v[0] as Record<string, unknown>
            return extractNumber(first?.['value'])
          }
          return 0
        }

        // If elements already represent services with numeric cost
        if (typeof firstCost === 'number' || typeof firstCost === 'string') {
          options = asArray.map((r) => {
            const courier = String(r['code'] ?? r['name'] ?? 'jne')
            const service = String(r['service'] ?? r['name'] ?? '')
            const description = String(r['description'] ?? '')
            const cost = extractNumber(r['cost'])
            const etd = r['etd'] ? String(r['etd']) : undefined
            return { courier, service, description, cost, etd }
          })
        } else {
          // fallback: nested costs arrays like Rajaongkir classic
          const first = results[0] as Record<string, unknown>
          const maybeCosts = first['costs'] ?? first['cost'] ?? []
          const costs = Array.isArray(maybeCosts) ? maybeCosts as Array<Record<string, unknown>> : []
          if (Array.isArray(costs)) {
            options = costs.map((c) => {
              const costVal = extractNumber(c['cost'] ?? c['price'])
              const courier = String(first['code'] ?? first['courier'] ?? 'jne')
              const service = String(c['service'] ?? c['name'] ?? c['service_type'] ?? '')
              const description = String(c['description'] ?? '')
              const etd = Array.isArray(c['cost']) && (c['cost'] as Array<Record<string, unknown>>)[0] ? String(((c['cost'] as Array<Record<string, unknown>>)[0]['etd']) ?? '') : (c['etd'] ? String(c['etd']) : undefined)
              return { courier, service, description, cost: Number(costVal), etd }
            })
          }
        }
      }

      // only keep selected shipping (REG) for a clean UI
      // auto-select REG service if available
      const preferred = options.find((o) => /\bREG\b/i.test(String(o.service))) || options[0] || null
      setSelectedShipping(preferred)
    } catch (err) {
      console.error(err)
      const msg = extractErrorMessage(err)
      setError(String(msg))
    } finally {
      setShippingLoading(false)
    }
  }

  const subtotal = useMemo(() => (product ? Number(product.price) : 0), [product])
  const shippingCost = selectedShipping ? Number(selectedShipping.cost ?? 0) : 0
  const grandTotal = subtotal + shippingCost

  const validForCheckout = useMemo(() => {
    const f = customerForm
    const emailValid = typeof f.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)
    const shippingCostValid = !!(selectedShipping && Number(selectedShipping.cost ?? 0) > 0)
    return !!(f.name && emailValid && f.phone && (selectedArea || f.city) && f.postalCode && f.country && shippingCostValid && !checkoutLoading)
  }, [customerForm, selectedArea, selectedShipping, checkoutLoading])

  const onCheckout = async () => {
    if (!product) return
    // basic validation
    if (!validForCheckout) return
    setError(null)
    // explicit validation with helpful messages
    if (!product) {
      setError('No product selected')
      return
    }
    if (!customerForm.name) {
      setError('Please enter recipient name')
      return
    }
    if (!customerForm.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerForm.email)) {
      setError('Please enter a valid email address')
      return
    }
    if (!customerForm.phone) {
      setError('Please enter phone number')
      return
    }
    if (!selectedArea && !customerForm.city) {
      setError('Please select a delivery area')
      return
    }
    if (!customerForm.postalCode) {
      setError('Postal code is required')
      return
    }
    if (!selectedShipping || !(Number(selectedShipping.cost ?? 0) > 0)) {
      setError('Shipping option is not selected or invalid')
      return
    }

    setCheckoutLoading(true)
    try {
      const payload: OrderRequestPayload = {
        productId: product.id,
        quantity: 1,
        customerName: customerForm.name,
        customerEmail: customerForm.email,
        customerPhone: customerForm.phone,
        shippingAddress: {
          name: customerForm.name,
          phone: customerForm.phone,
          address: customerForm.details || addressKeyword,
          city: customerForm.city || selectedArea?.city || '',
          state: customerForm.province || selectedArea?.province || '',
          postalCode: customerForm.postalCode || selectedArea?.postal || '',
          country: customerForm.country || 'Indonesia'
        },
        shippingCost: shippingCost
      }

      // Logging payload
      console.log('========== CHECKOUT ==========')
      console.log('Payload :')
      console.log(JSON.stringify(payload, null, 2))

      // Step 1: create order
      console.log('========== CREATE ORDER =========')
      const orderRes = await createOrder(payload)
      console.log('Response :')
      console.log(orderRes?.data)

      const orderId: string | undefined = orderRes?.data?.data?.id
      if (!orderId) {
        const msg = orderRes?.data?.message ?? 'Order created but id not returned'
        throw new Error(String(msg))
      }

      // Step 2: create payment transaction
      console.log('========== CREATE PAYMENT =========')
      const payRes = await createTransaction(orderId)
      console.log('Response :')
      console.log(payRes?.data)

      const redirectUrl: string | undefined = payRes?.data?.data?.redirectUrl
      if (!redirectUrl) {
        const msg = payRes?.data?.message ?? 'Payment created but redirectUrl not returned'
        throw new Error(String(msg))
      }

      console.log('========== REDIRECT =========')
      console.log(redirectUrl)
      window.location.href = redirectUrl
    } catch (err) {
      // Detailed axios error logging
      if (axios.isAxiosError(err)) {
        console.log('AXIOS ERROR DETAILS:')
        console.log('STATUS')
        console.log(err.response?.status)
        console.log('HEADERS')
        console.log(err.response?.headers)
        console.log('REQUEST')
        console.log(err.config)
        console.log('RESPONSE')
        console.log(err.response?.data)
        setError(err.response?.data?.message || extractErrorMessage(err) || 'Checkout failed')
      } else {
        console.error(err)
        setError(extractErrorMessage(err) || 'Checkout failed')
      }
      setCheckoutLoading(false)
    }
  }

  if (loadingProduct) return <div className="p-xl text-on-surface-variant">Loading product...</div>
  if (error) return <div className="p-xl text-error">{error}</div>
  if (!product) return <div className="p-xl">Product not found</div>

  return (
    <main className="max-w-max_width mx-auto px-md md:px-lg mt-md space-y-md pb-32 md:pb-40">
      <section className="animate-slide-up">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-lg items-start">
          <div className="space-y-md">
            <div className="w-full rounded-xl overflow-hidden bg-surface-container-low relative aspect-[4/3]">
              {selectedImage ? <img alt={product.name} className="w-full h-full object-cover" src={selectedImage} /> : <div />}
              <div className="absolute top-md left-md"><span className="bg-primary text-on-primary px-sm py-xs rounded-md text-label-md font-label-md uppercase tracking-widest">New Arrival</span></div>
            </div>
            <div className="flex gap-sm overflow-x-auto no-scrollbar pb-sm">
              {product.image_urls?.map((src, i) => (
                <button key={i} onClick={() => setSelectedImage(src)} className={`flex-shrink-0 rounded-lg overflow-hidden cursor-pointer w-16 h-16 ${selectedImage === src ? 'border-2 border-primary' : 'border border-outline-variant opacity-60 hover:opacity-100'}`}>
                  <img alt={`${product.name} ${i}`} className="w-full h-full object-cover" src={src} />
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-lg">
            <div className="space-y-xs">
              <h1 className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface">{product.name}</h1>
              <div className="flex items-center gap-sm"><span className="text-primary font-bold text-headline-md">{formatCurrency(product.price)}</span></div>
            </div>
            <p className="text-on-surface-variant font-body-lg">{product.description}</p>

            <div className="space-y-md">
              {product.variants?.map((v, idx) => (
                <div key={idx}>
                  <span className="font-label-md text-label-md text-on-surface uppercase tracking-wider block mb-sm">{v.name}</span>
                  <div className="flex flex-wrap gap-sm">
                    {v.options.map((opt) => (
                      <button key={opt} onClick={() => setSelectedVariant((s) => ({ ...s, [v.name]: opt }))} className={`px-lg py-sm rounded-full ${selectedVariant[v.name] === opt ? 'border-2 border-primary bg-primary/10 text-primary font-semibold' : 'border border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary'}`}>
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>

      <section className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <div className="bg-surface-container-lowest dark:bg-surface-container-low rounded-xl border border-outline-variant overflow-hidden">
          <div className="p-md md:p-lg border-b border-outline-variant flex items-center gap-md">
            <div className="bg-primary/10 p-sm rounded-lg text-primary"><span className="material-symbols-outlined" data-icon="local_shipping">local_shipping</span></div>
            <div><h2 className="font-headline-md text-headline-md text-on-surface">Shipping & Delivery</h2><p className="text-label-md text-on-surface-variant uppercase tracking-wider">Premium Logistics</p></div>
          </div>
          <div className="p-md md:p-lg space-y-lg">
            <div className="relative" ref={rootRef}>
              <label className="font-label-md text-label-md text-on-surface-variant block mb-xs">Search Delivery Address</label>
              <div className="relative">
                <span className="absolute left-md top-1/2 -translate-y-1/2 material-symbols-outlined text-outline" data-icon="search">search</span>
                <input ref={inputRef} value={addressKeyword} onChange={(e) => { setAddressKeyword(e.target.value); setSelectedArea(null) }} onKeyDown={onKeyDown} onFocus={() => setIsFocused(true)} className="w-full bg-surface border border-outline-variant rounded-lg pl-xl pr-md py-md focus:ring-2 focus:ring-primary focus:border-primary transition-all outline-none" placeholder="Enter your area, district, or city..." />
              </div>

              <div className={`${isOpen ? '' : 'hidden'} absolute z-50 left-0 right-0 mt-xs bg-white dark:bg-surface-container-low border border-outline-variant rounded-xl shadow-xl max-h-60 overflow-y-auto no-scrollbar`}> 
                {addressLoading && <div className="p-md">Searching...</div>}
                {!addressLoading && addressError && (
                  <div className="p-md text-error">{addressError}</div>
                )}
                {!addressLoading && !addressError && addressSuggestions.length === 0 && (
                  <div className="p-md text-on-surface-variant">No suggestions</div>
                )}
                {!addressLoading && addressSuggestions.map((a, i) => (
                  <button key={a.id} onClick={() => selectArea(a)} className={`w-full text-left p-md hover:bg-primary/5 ${i === focusedIndex ? 'bg-primary/10' : ''}`}>
                    <p className="font-bold text-on-surface">{a.name}</p>
                    <p className="text-label-md text-on-surface-variant">{[a.district, a.city, a.province].filter(Boolean).join(', ')}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
              <div className="space-y-md">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                  <div className="space-y-xs">
                    <label className="font-label-md text-label-md text-on-surface-variant">Recipient Name</label>
                    <input value={customerForm.name} onChange={(e)=>setCustomerForm({...customerForm,name:e.target.value})} className="w-full bg-surface border border-outline-variant rounded-lg px-md py-xs focus:ring-2 focus:ring-primary outline-none" placeholder="John Doe" type="text"/>
                    <label className="font-label-md text-label-md text-on-surface-variant">Email</label>
                    <input value={customerForm.email} onChange={(e)=>setCustomerForm({...customerForm,email:e.target.value})} className="w-full bg-surface border border-outline-variant rounded-lg px-md py-xs focus:ring-2 focus:ring-primary outline-none" placeholder="name@domain.com" type="email"/>
                  </div>
                  <div className="space-y-xs"><label className="font-label-md text-label-md text-on-surface-variant">Phone Number</label><input value={customerForm.phone} onChange={(e)=>setCustomerForm({...customerForm,phone:e.target.value})} className="w-full bg-surface border border-outline-variant rounded-lg px-md py-xs focus:ring-2 focus:ring-primary outline-none" placeholder="0812-3456-7890" type="tel"/></div>
                </div>
                <div className="space-y-xs"><label className="font-label-md text-label-md text-on-surface-variant">Detailed Address</label><textarea value={customerForm.details} onChange={(e)=>setCustomerForm({...customerForm,details:e.target.value})} className="w-full bg-surface border border-outline-variant rounded-lg px-md py-xs focus:ring-2 focus:ring-primary outline-none h-20 resize-none" placeholder="Apartment name, floor, unit no., or landmarks..."></textarea></div>
              </div>

              <div className="space-y-md">
                <div className="grid grid-cols-2 gap-md">
                  <div className="space-y-xs"><label className="font-label-md text-label-md text-on-surface-variant">Postal Code</label><input value={customerForm.postalCode} readOnly className="w-full bg-surface border border-outline-variant rounded-lg px-md py-xs focus:ring-2 focus:ring-primary outline-none bg-surface-container-low" placeholder="12345" type="text"/></div>
                  <div className="space-y-xs"><label className="font-label-md text-label-md text-on-surface-variant">Notes (Optional)</label><input className="w-full bg-surface border border-outline-variant rounded-lg px-md py-xs focus:ring-2 focus:ring-primary outline-none" placeholder="e.g. Leave at front door" type="text"/></div>
                </div>
                <div id="shipping-status" className={`flex items-center gap-sm text-label-md font-semibold px-md py-sm rounded-lg ${shippingLoading ? '' : 'hidden'}`}><span className="animate-spin material-symbols-outlined text-primary">sync</span><span>Calculating shipping...</span></div>
              </div>
            </div>

              <div className="space-y-md">
                {shippingLoading && (
                  <div className="space-y-sm" id="rates-skeleton">
                    <div className="skeleton h-20 w-full rounded-xl opacity-20"></div>
                    <div className="skeleton h-20 w-full rounded-xl opacity-20"></div>
                  </div>
                )}

                {!shippingLoading && selectedShipping && (
                  <div className={`relative flex items-center justify-between p-md border border-outline-variant rounded-xl transition-all`}>
                    <div className="flex items-center gap-md">
                      <div className="w-10 h-10 rounded-lg bg-surface flex items-center justify-center"><span className="material-symbols-outlined text-primary">local_shipping</span></div>
                      <div>
                        <p className="font-bold text-on-surface">{selectedShipping.service || selectedShipping.description}</p>
                        <p className="text-label-md text-on-surface-variant">{selectedShipping.description ?? selectedShipping.service}</p>
                      </div>
                    </div>
                    <span className="font-bold text-primary">{formatCurrency(Number(selectedShipping.cost ?? 0))}</span>
                  </div>
                )}

                {!shippingLoading && !selectedShipping && (
                  <div className="col-span-2 text-on-surface-variant">No courier available</div>
                )}
              </div>
          </div>
        </div>
      </section>

      <footer className="fixed bottom-0 left-0 right-0 z-50 glass-nav border-t border-outline-variant p-sm md:p-lg flex items-center justify-center">
        <div className="w-full max-w-max_width flex flex-col md:flex-row items-center justify-between gap-lg">
          <div className="flex flex-col">
            <div className="space-y-xs">
              <div className="flex justify-between items-center gap-md text-label-md text-on-surface-variant"><span className="uppercase font-semibold">Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
              <div className="flex justify-between items-center gap-md text-label-md text-on-surface-variant"><span className="uppercase font-semibold">Ongkos Kirim</span><span id="shipping-cost-display">{selectedShipping ? formatCurrency(Number(selectedShipping.cost ?? 0)) : '--'}</span></div>
              <div className="flex flex-col pt-xs border-t border-outline-variant"><span className="text-label-md text-on-surface-variant uppercase font-semibold">Grand Total</span><span className="text-headline-md font-bold text-on-surface transition-all duration-300">{formatCurrency(grandTotal)}</span></div>
            </div>
          </div>
          <div className="flex items-center gap-md w-full md:w-auto justify-between md:justify-end">
            <button className="hidden md:flex items-center justify-center w-12 h-12 rounded-full border border-outline-variant text-on-surface-variant hover:bg-surface-container transition-colors"><span className="material-symbols-outlined" data-icon="shopping_cart">shopping_cart</span></button>
            <button disabled={!validForCheckout} onClick={onCheckout} className="w-full md:w-auto bg-primary disabled:opacity-50 text-on-primary font-bold px-xl py-md rounded-xl flex items-center justify-center gap-md active:scale-95 transition-transform shadow-lg shadow-primary/20">{checkoutLoading ? 'Processing…' : 'Complete Purchase'}<span className="material-symbols-outlined text-base" data-icon="arrow_forward">arrow_forward</span></button>
          </div>
        </div>
      </footer>
    </main>
  )
}
