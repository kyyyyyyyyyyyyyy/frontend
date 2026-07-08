import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Product } from '../../types/product'
import { getProducts, deleteProduct } from '../../api/products'

export default function ProductsPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [form, setForm] = useState({ name:'', slug:'', description:'', price:'', weight:'', image_urls:'', isActive:'true', variants: [{name:'', options:''}] as {name:string,options:string}[] })

  const load = async () => {
    setLoading(true); setError(null)
    try { setItems(await getProducts()) } catch (e:any) { setError(e?.response?.data?.message || 'Failed to load products') } finally { setLoading(false) }
  }

  const appendUrls = (urls: string[]) => {
    setForm(p => ({ ...p, image_urls: [...p.image_urls.split('\n').map(x=>x.trim()).filter(Boolean), ...urls].join('\n') }))
  }

  const uploadToCloudinary = async (files: FileList | File[]) => {
    setUploadError(null); setUploading(true)
    try {
      const entries = Array.from(files)
      const uploaded: string[] = []
      for (const file of entries) {
        const fd = new FormData()
        fd.append('file', file)
        fd.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string)
        const res = await fetch(`${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME ? `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/` : ''}image/upload`, { method: 'POST', body: fd })
        if (!res.ok) throw new Error('Upload failed')
        const json = await res.json()
        uploaded.push(json.secure_url)
      }
      appendUrls(uploaded)
    } catch (e:any) { setUploadError(e?.message || 'Upload failed') } finally { setUploading(false) }
  }

  useEffect(()=>{ (async()=>await load())() }, [])

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null); setSubmitting(true)
    try {
      const variants = form.variants.map(v=>({name:v.name.trim(),options:v.options.split(',').map(x=>x.trim()).filter(Boolean)}))
      const image_urls = form.image_urls.split('\n').map(x=>x.trim()).filter(Boolean).map(x=>x.replace(/[\r\n]+$/,''))
      if (image_urls.length === 0) throw new Error('Image URLs are required')
      const { createProduct } = await import('../../api/products')
      await createProduct({ name: form.name, slug: form.slug, description: form.description || undefined, price: Number(form.price), weight: form.weight ? Number(form.weight) : undefined, image_urls, variants: variants.length?variants:undefined, isActive: form.isActive==='true' })
      setOpen(false)
      await load()
      navigate('/app/products')
    } catch (e:any) { setFormError(e?.response?.data?.message || e?.message || 'Create failed') } finally { setSubmitting(false) }
  }

  const onDelete = async (id: string) => {
    if (!confirm('Permanently delete this product?')) return
    await deleteProduct(id)
    setItems(prev => prev.filter(p => p.id !== id))
  }

  const filtered = items.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.slug.toLowerCase().includes(search.toLowerCase()))

  return (
    <section className="p-xl max-w-[1440px] mx-auto w-full space-y-xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-md">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">Products</h2>
          <p className="text-on-surface-variant mt-xs">Manage your inventory catalog and variants.</p>
        </div>
        <div className="flex gap-md">
          <button onClick={load} className="flex items-center gap-sm px-lg py-sm bg-surface-container-lowest border border-outline-variant rounded-lg hover:bg-surface-container-low transition-colors font-semibold active:scale-95">
            <span className="material-symbols-outlined text-[18px]">refresh</span>Refresh
          </button>
          <button onClick={()=>{setFormError(null);setForm({name:'',slug:'',description:'',price:'',weight:'',image_urls:'',isActive:'true',variants:[{name:'',options:''}]});setUploadError(null);setOpen(true)}} className="flex items-center gap-sm px-lg py-sm bg-primary text-on-primary rounded-lg shadow-sm hover:shadow-md transition-all font-semibold active:scale-95">
            <span className="material-symbols-outlined text-[18px]">add</span>Add Product
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
        <div className="bg-surface-container-lowest border border-outline-variant p-lg rounded-xl flex items-center justify-between">
          <div><p className="font-label-md text-on-surface-variant uppercase tracking-wider">Total Inventory</p><p className="font-headline-lg text-headline-lg mt-sm">{String(items.length)}</p></div>
          <span className="material-symbols-outlined text-[32px] text-primary opacity-20">inventory</span>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant p-lg rounded-xl flex items-center justify-between">
          <div><p className="font-label-md text-on-surface-variant uppercase tracking-wider">Active Status</p><p className="font-headline-lg text-headline-lg mt-sm">{items.length?String(Math.round(items.filter(p=>p.is_active==='true').length/items.length*100))+'%':'0%'}</p></div>
          <span className="material-symbols-outlined text-[32px] text-secondary opacity-20">check_circle</span>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant p-lg rounded-xl flex items-center justify-between">
          <div><p className="font-label-md text-on-surface-variant uppercase tracking-wider">Low Stock</p><p className="font-headline-lg text-headline-lg mt-sm text-error">{String(items.filter(p=>p.price===0).length)} Items</p></div>
          <span className="material-symbols-outlined text-[32px] text-error opacity-20">warning</span>
        </div>
      </div>

      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm">
        <div className="px-lg py-md border-b border-outline-variant flex items-center justify-between">
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products..." className="w-full md:w-80 bg-surface border border-outline-variant rounded-lg px-md py-sm text-body-md"/>
        </div>
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-low/50">
                <th className="px-lg py-md font-label-md text-on-surface-variant uppercase tracking-wider w-16">Image</th>
                <th className="px-lg py-md font-label-md text-on-surface-variant uppercase tracking-wider">Product Info</th>
                <th className="px-lg py-md font-label-md text-on-surface-variant uppercase tracking-wider">Price</th>
                <th className="px-lg py-md font-label-md text-on-surface-variant uppercase tracking-wider text-center">Weight</th>
                <th className="px-lg py-md font-label-md text-on-surface-variant uppercase tracking-wider text-center">Status</th>
                <th className="px-lg py-md font-label-md text-on-surface-variant uppercase tracking-wider">Created At</th>
                <th className="px-lg py-md font-label-md text-on-surface-variant uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40">
              {loading && <tr><td colSpan={7} className="px-lg py-md text-center text-on-surface-variant">Loading…</td></tr>}
              {error && !loading && <tr><td colSpan={7} className="px-lg py-md text-center text-error">{error}</td></tr>}
              {!loading && filtered.map(p=>(
                <tr key={p.id} className="group hover:bg-surface-container-low transition-colors duration-150">
                  <td className="px-lg py-md">
                    {p.image_urls?.length ? (
                      <div className="flex -space-x-2">
                        {p.image_urls.slice(0,3).map((src,i)=>(
                          <div key={i} className="w-10 h-10 rounded-lg bg-surface-container-highest overflow-hidden border border-outline-variant flex-shrink-0">
                            <img className="w-full h-full object-cover" alt="" src={src} loading="lazy" onError={(e)=>{ (e.target as HTMLImageElement).style.display='none'; const fallback=(e.target as HTMLImageElement).nextElementSibling as HTMLElement|null; if(fallback) fallback.style.display='flex'; }}/>
                          </div>
                        ))}
                        {p.image_urls.length>3 && (
                          <div className="w-10 h-10 rounded-lg bg-surface-container-high border border-outline-variant flex items-center justify-center font-label-md text-label-md text-on-surface-variant flex-shrink-0">
                            +{p.image_urls.length-3}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="material-symbols-outlined text-outline text-[20px]">image</span>
                    )}
                  </td>
                  <td className="px-lg py-md">
                    <div className="flex flex-col gap-xs">
                      <div className="flex items-center gap-sm">
                        <span className="font-headline-md text-on-surface">{p.name}</span>
                        {p.variants?.length ? <span className="px-xs py-0.5 bg-secondary-container/50 text-on-secondary-container text-[10px] font-bold rounded uppercase tracking-tighter">{String(p.variants.length)} Variants</span> : null}
                      </div>
                      <code className="text-code font-code text-on-surface-variant opacity-60">{p.slug}</code>
                    </div>
                  </td>
                  <td className="px-lg py-md font-semibold text-primary">Rp {Number(p.price).toLocaleString('id-ID')},00</td>
                  <td className="px-lg py-md text-center text-on-surface-variant">{p.weight ? p.weight+' g' : '-'}</td>
                  <td className="px-lg py-md text-center">
                    <span className={`inline-flex items-center px-sm py-1 rounded-md text-[11px] font-bold uppercase tracking-wider ${p.is_active==='true'?'bg-primary/10 text-primary':'bg-error/10 text-error'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${p.is_active==='true'?'bg-primary':'bg-error'}`}></span>
                      {p.is_active==='true'?'Active':'Inactive'}
                    </span>
                  </td>
                  <td className="px-lg py-md text-on-surface-variant font-code text-[13px]">{p.created_at || '-'}</td>
                  <td className="px-lg py-md text-right">
                    <div className="flex items-center justify-end gap-md">
                      <button onClick={()=>navigate(`/app/products/${p.id}`)} className="p-sm rounded-lg hover:bg-surface-container-high text-on-surface-variant transition-colors"><span className="material-symbols-outlined text-[20px]">visibility</span></button>
                      <button onClick={()=>navigate(`/app/products/${p.id}/edit`)} className="p-sm rounded-lg hover:bg-surface-container-high text-on-surface-variant transition-colors"><span className="material-symbols-outlined text-[20px]">edit</span></button>
                      <button onClick={()=>onDelete(p.id)} className="p-sm rounded-lg hover:bg-error/10 text-on-surface-variant transition-colors"><span className="material-symbols-outlined text-[20px] text-error">delete</span></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-lg py-md border-t border-outline-variant flex items-center justify-between">
          <p className="text-label-md text-on-surface-variant">{`Showing ${filtered.length} product${filtered.length!==1?'s':''}`}</p>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-md bg-black/20 backdrop-blur-sm">
          <div className="w-full max-w-[800px] bg-surface-container-lowest rounded-xl flex flex-col max-h-[90vh] border border-outline-variant overflow-hidden shadow-xl">
            <header className="px-xl py-lg border-b border-outline-variant flex items-center justify-between">
              <div><h1 className="font-headline-md text-headline-md text-primary">Add New Product</h1><p className="font-body-md text-body-md text-on-surface-variant">Define product specifications and inventory variants.</p></div>
              <button onClick={()=>setOpen(false)} className="p-sm rounded-full hover:bg-surface-container-high transition-colors"><span className="material-symbols-outlined text-on-surface-variant">close</span></button>
            </header>
            <form onSubmit={onCreate} className="flex-1 overflow-y-auto custom-scrollbar p-xl space-y-xl">
              <section className="space-y-lg">
                <div className="flex items-center gap-sm"><span className="material-symbols-outlined text-primary" style={{fontVariationSettings:"'FILL' 1"}}>info</span><h2 className="font-headline-md text-headline-md text-on-surface">Basic Information</h2></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
                  <div className="space-y-xs"><label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Product Name *</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="w-full px-md py-sm rounded-lg border border-outline-variant bg-surface-container-lowest font-body-md"/> </div>
                  <div className="space-y-xs"><label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Slug *</label><div className="relative"><span className="absolute left-md top-1/2 -translate-y-1/2 text-on-surface-variant/40 font-code text-code">/products/</span><input required value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})} className="w-full pl-[84px] pr-md py-sm rounded-lg border border-outline-variant bg-surface-container-lowest font-body-md text-left"/></div></div>
                  <div className="space-y-xs md:col-span-2"><label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Description</label><textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} className="w-full px-md py-sm rounded-lg border border-outline-variant bg-surface-container-lowest font-body-md" rows={3}/></div>
                </div>
              </section>
              <hr className="border-outline-variant"/>
              <section className="space-y-lg">
                <div className="flex items-center gap-sm"><span className="material-symbols-outlined text-primary" style={{fontVariationSettings:"'FILL' 1"}}>payments</span><h2 className="font-headline-md text-headline-md text-on-surface">Pricing & Logistics</h2></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
                  <div className="space-y-xs"><label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Price (IDR) *</label><div className="relative"><span className="absolute left-md top-1/2 -translate-y-1/2 text-on-surface font-semibold">Rp</span><input required type="number" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} className="w-full pl-[40px] pr-md py-sm rounded-lg border border-outline-variant bg-surface-container-lowest font-body-md"/></div></div>
                  <div className="space-y-xs"><label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Weight (Gram)</label><div className="relative"><input type="number" value={form.weight} onChange={e=>setForm({...form,weight:e.target.value})} className="w-full pl-md pr-[54px] py-sm rounded-lg border border-outline-variant bg-surface-container-lowest font-body-md"/><span className="absolute right-md top-1/2 -translate-y-1/2 text-on-surface-variant font-label-md">gram</span></div></div>
                </div>
              </section>
              <hr className="border-outline-variant"/>
              <section className="space-y-lg">
                <div className="flex items-center gap-sm"><span className="material-symbols-outlined text-primary" style={{fontVariationSettings:"'FILL' 1"}}>image</span><h2 className="font-headline-md text-headline-md text-on-surface">Product Images *</h2></div>
                <div className="space-y-md">
                  <div className="flex items-start gap-md">
                    <label className="flex items-center gap-sm px-lg py-sm bg-surface-container-lowest border border-outline-variant rounded-lg cursor-pointer hover:bg-surface-container-low transition-colors text-body-md">
                      <span className="material-symbols-outlined text-[18px]">cloud_upload</span>
                      <span>{uploading ? 'Uploading…' : 'Upload Images'}</span>
                      <input type="file" accept="image/*" multiple disabled={uploading} className="hidden" onChange={(e)=>{ if(e.target.files) uploadToCloudinary(e.target.files) }}/>
                    </label>
                    <div className="text-body-md text-on-surface-variant">
                      <p>Or paste URLs below. One image URL per line (min 1 URL).</p>
                      {uploadError && <p className="text-error text-sm">{uploadError}</p>}
                    </div>
                  </div>
                  <textarea value={form.image_urls} onChange={e=>setForm({...form,image_urls:e.target.value})} className="w-full px-md py-sm rounded-lg border border-outline-variant bg-surface-container-lowest font-body-md" placeholder={"https://...\nhttps://..."} rows={3}/>
                </div>
              </section>
              <hr className="border-outline-variant"/>
              <section className="space-y-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-sm"><span className="material-symbols-outlined text-primary" style={{fontVariationSettings:"'FILL' 1"}}>layers</span><h2 className="font-headline-md text-headline-md text-on-surface">Product Variants</h2></div>
                  <button type="button" onClick={()=>setForm({...form,variants:[...form.variants,{name:'',options:''}]})} className="text-primary font-label-md flex items-center gap-xs hover:underline"><span className="material-symbols-outlined text-body-md">add_circle</span>Add Variant Type</button>
                </div>
                <div className="space-y-md">
                  {form.variants.map((v,i)=>(
                    <div key={i} className="p-md rounded-xl border border-outline-variant bg-surface-container-low flex flex-col gap-md">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-md w-full">
                          <input value={v.name} onChange={e=>{const n=[...form.variants];n[i]={...v,name:e.target.value};setForm({...form,variants:n})}} placeholder="Variant Name (e.g. Color)" className="bg-transparent border-none font-headline-md p-0 w-40 border-b border-outline focus:ring-0"/>
                          <input value={v.options} onChange={e=>{const n=[...form.variants];n[i]={...v,options:e.target.value};setForm({...form,variants:n})}} placeholder="Options separated by comma (Red,Blue)" className="bg-transparent border-none font-headline-md p-0 flex-1 border-b border-outline focus:ring-0"/>
                        </div>
                        <button type="button" onClick={()=>setForm({...form,variants:form.variants.filter((_,idx)=>idx!==i)})} className="text-error hover:bg-error-container/20 p-sm rounded-full transition-colors"><span className="material-symbols-outlined">delete</span></button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {formError && <div className="rounded-lg border border-error/30 bg-error-container px-md py-sm text-sm text-on-error-container">{formError}</div>}
            </form>
            <footer className="px-xl py-lg border-t border-outline-variant bg-surface-container flex items-center justify-end gap-md">
              <button type="button" onClick={()=>setOpen(false)} className="px-xl py-md text-on-surface-variant font-label-md hover:bg-surface-container-high rounded-lg transition-colors">Cancel</button>
              <button disabled={submitting} onClick={onCreate} className="px-2xl py-md bg-primary text-on-primary rounded-lg font-headline-md shadow-md hover:brightness-110 transition-all active:scale-95">{submitting?'Saving…':'Create Product'}</button>
            </footer>
          </div>
        </div>
      )}
    </section>
  )
}
