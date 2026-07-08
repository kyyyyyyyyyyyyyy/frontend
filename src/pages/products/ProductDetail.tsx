import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { Product, UpdateProductPayload } from '../../types/product'
import { getProductById, updateProduct } from '../../api/products'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [p, setP] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string|null>(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name:'', slug:'', description:'', price:'', weight:'', image_urls:'', isActive:'true', variants: [{name:'',options:''}] as {name:string,options:string}[] })
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string|null>(null)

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

  useEffect(()=>{ (async()=>{
    if(!id) return
    setLoading(true); setError(null)
    try { const data = await getProductById(id); setP(data); setForm({ name: data.name, slug: data.slug, description: data.description??'', price: String(data.price), weight: data.weight?String(data.weight):'', image_urls: data.image_urls.join('\n'), isActive: data.is_active==='true'?'true':'false', variants: data.variants?.map(v=>({name:v.name,options:v.options.join(',')}))??[{name:'',options:''}] }) } catch (e:any) { setError(e?.response?.data?.message || 'Load failed') } finally { setLoading(false) }
  })() }, [id])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); if(!id) return
    setSubmitting(true); setError(null)
    try {
      const variants = form.variants.map(v=>({name:v.name.trim(),options:v.options.split(',').map(x=>x.trim()).filter(Boolean)}))
      const image_urls = form.image_urls.split('\n').map(x=>x.trim()).filter(Boolean).map(x=>x.replace(/[\r\n]+$/,''))
      const payload: UpdateProductPayload = { name: form.name, slug: form.slug, description: form.description||undefined, price: Number(form.price), weight: form.weight?Number(form.weight):undefined, image_urls: image_urls.length?image_urls:[], variants: variants.length?variants:undefined, isActive: form.isActive==='true' }
      const updated = await updateProduct(id, payload)
      setP(updated); setEditing(false)
    } catch (e:any) { setError(e?.response?.data?.message || 'Update failed') } finally { setSubmitting(false) }
  }

  if (loading) return <div className="p-xl text-on-surface-variant">Loading…</div>
  if (!p) return <div className="p-xl text-error">{error || 'Product not found'}</div>

  return (
    <main className="lg:ml-[240px] p-lg md:p-xl max-w-[1440px] mx-auto">
      <nav className="flex items-center gap-xs mb-lg text-on-surface-variant font-label-md">
        <button onClick={()=>navigate('/app/products')} className="hover:text-primary transition-colors">Products</button>
        <span className="material-symbols-outlined text-[16px]">chevron_right</span>
        <span className="text-primary font-bold">{p.name}</span>
      </nav>
      {error && <div className="mb-lg rounded-lg border border-error/30 bg-error-container px-md py-sm text-sm text-on-error-container">{error}</div>}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-md mb-xl">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface mb-xs">{p.name}</h1>
          <div className="flex items-center gap-sm">
            <span className="bg-secondary-container text-on-secondary-container px-sm py-xs rounded-md font-label-md text-label-md">{p.is_active==='true'?'Active Stock':'Inactive'}</span>
            <span className="font-code text-code text-on-surface-variant">SKU: {p.slug}</span>
          </div>
        </div>
        <div className="flex gap-md">
          <button onClick={()=>setEditing(e=>!e)} className="flex items-center gap-xs px-lg py-md rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container-high transition-all active:scale-95">
            <span className="material-symbols-outlined text-[20px]">edit</span><span className="font-label-md text-label-md">{editing?'Cancel':'Edit Product'}</span>
          </button>
          <button onClick={()=>{ if(confirm('Permanently delete this product?')){ navigate('/app/products') }}} className="flex items-center gap-xs px-lg py-md rounded-lg bg-error text-on-error hover:shadow-lg transition-all active:scale-95">
            <span className="material-symbols-outlined text-[20px]">delete</span><span className="font-label-md text-label-md">Delete Product</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl">
        <div className="lg:col-span-7 space-y-md">
          <div className="grid grid-cols-2 gap-md">
            {p.image_urls?.length ? p.image_urls.map((src,i)=>(
              <div key={i} className={`rounded-xl overflow-hidden border border-outline-variant bg-surface-container-lowest ${i===0?'col-span-2 aspect-video':'aspect-square'}`}>
                <img className="w-full h-full object-contain" alt="" src={src} loading="lazy" onError={(e)=>{ (e.target as HTMLImageElement).style.display='none'; }} />
              </div>
            )) : (
              <div className="col-span-2 aspect-video rounded-xl border border-outline-variant bg-surface-container-lowest flex items-center justify-center">
                <span className="material-symbols-outlined text-outline text-[48px]">image</span>
              </div>
            )}
          </div>
        </div>
        <div className="lg:col-span-5 space-y-xl">
          {!editing ? (
            <>
              <section className="glass-panel p-xl rounded-xl space-y-lg border border-outline-variant">
                <div><p className="text-on-surface-variant font-label-md text-label-md uppercase tracking-widest mb-xs">MSRP</p><h2 className="font-display text-display text-primary">Rp {Number(p.price).toLocaleString('id-ID')},00</h2></div>
                <div className="grid grid-cols-2 gap-lg border-t border-outline-variant pt-lg">
                  <div><p className="text-on-surface-variant font-label-md text-label-md mb-xs">Weight</p><p className="font-headline-md text-headline-md text-on-surface">{p.weight ? p.weight+' g' : '-'}</p></div>
                  <div><p className="text-on-surface-variant font-label-md text-label-md mb-xs">Slug</p><p className="font-code text-code text-on-surface bg-surface-container px-sm py-xs rounded">{p.slug}</p></div>
                </div>
              </section>
              <section className="space-y-lg">
                <h3 className="font-headline-md text-headline-md text-on-surface">Variants</h3>
                <div className="space-y-md">
                  {p.variants?.length ? p.variants.map((v,i)=>(
                    <div key={i} className="flex flex-wrap gap-sm items-center">
                      <div className="w-24 font-semibold text-on-surface-variant">{v.name}</div>
                      <div className="flex flex-wrap gap-sm">{v.options.map((o,j)=> <span key={j} className="px-md py-sm bg-surface-container-highest rounded-full font-body-md text-on-surface">{o}</span>)}</div>
                    </div>
                  )) : <p className="font-body-md text-on-surface-variant">No variants</p>}
                </div>
              </section>
              <section className="space-y-md">
                <h3 className="font-headline-md text-headline-md text-on-surface">Description</h3>
                <p className="text-on-surface-variant font-body-lg text-body-lg leading-relaxed">{p.description || 'No description provided.'}</p>
              </section>
              <footer className="pt-xl border-t border-outline-variant flex flex-col gap-sm">
                <div className="flex items-center gap-sm text-on-surface-variant font-label-md"><span className="material-symbols-outlined text-[18px]">calendar_today</span><span>Created At:</span><span className="text-on-surface font-semibold">{p.created_at || '-'}</span></div>
                <div className="flex items-center gap-sm text-on-surface-variant font-label-md"><span className="material-symbols-outlined text-[18px]">history</span><span>Last Updated:</span><span className="text-on-surface font-semibold">{p.updated_at || '-'}</span></div>
              </footer>
            </>
          ) : (
            <form onSubmit={onSubmit} className="space-y-xl">
              <section className="space-y-lg border border-outline-variant rounded-xl p-xl">
                <div className="flex items-center gap-sm"><span className="material-symbols-outlined text-primary" style={{fontVariationSettings:"'FILL' 1"}}>info</span><h2 className="font-headline-md text-headline-md text-on-surface">Basic Information</h2></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
                  <div className="space-y-xs"><label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Name *</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="w-full px-md py-sm rounded-lg border border-outline-variant bg-surface-container-lowest font-body-md"/></div>
                  <div className="space-y-xs"><label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Slug *</label><div className="relative"><span className="absolute left-md top-1/2 -translate-y-1/2 text-on-surface-variant/40 font-code text-code">/products/</span><input required value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})} className="w-full pl-[84px] pr-md py-sm rounded-lg border border-outline-variant bg-surface-container-lowest font-body-md"/></div></div>
                  <div className="space-y-xs md:col-span-2"><label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Description</label><textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} className="w-full px-md py-sm rounded-lg border border-outline-variant bg-surface-container-lowest font-body-md" rows={3}/></div>
                </div>
              </section>
              <section className="space-y-lg border border-outline-variant rounded-xl p-xl">
                <div className="flex items-center gap-sm"><span className="material-symbols-outlined text-primary" style={{fontVariationSettings:"'FILL' 1"}}>payments</span><h2 className="font-headline-md text-headline-md text-on-surface">Pricing & Logistics</h2></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
                  <div className="space-y-xs"><label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Price (IDR) *</label><div className="relative"><span className="absolute left-md top-1/2 -translate-y-1/2 text-on-surface font-semibold">Rp</span><input required type="number" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} className="w-full pl-[40px] pr-md py-sm rounded-lg border border-outline-variant bg-surface-container-lowest font-body-md"/></div></div>
                  <div className="space-y-xs"><label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Weight (Gram)</label><div className="relative"><input type="number" value={form.weight} onChange={e=>setForm({...form,weight:e.target.value})} className="w-full pl-md pr-[54px] py-sm rounded-lg border border-outline-variant bg-surface-container-lowest font-body-md"/><span className="absolute right-md top-1/2 -translate-y-1/2 text-on-surface-variant font-label-md">gram</span></div></div>
                </div>
              </section>
              <section className="space-y-lg border border-outline-variant rounded-xl p-xl">
                <div className="flex items-center gap-sm"><span className="material-symbols-outlined text-primary" style={{fontVariationSettings:"'FILL' 1"}}>image</span><h2 className="font-headline-md text-headline-md text-on-surface">Images</h2></div>
                <div className="space-y-md">
                  <div className="flex items-start gap-md">
                    <label className="flex items-center gap-sm px-lg py-sm bg-surface-container-lowest border border-outline-variant rounded-lg cursor-pointer hover:bg-surface-container-low transition-colors text-body-md">
                      <span className="material-symbols-outlined text-[18px]">cloud_upload</span>
                      <span>{uploading?'Uploading…':'Upload Images'}</span>
                      <input type="file" accept="image/*" multiple disabled={uploading} className="hidden" onChange={(e)=>{ if(e.target.files) uploadToCloudinary(e.target.files) }}/>
                    </label>
                    <div className="text-body-md text-on-surface-variant">
                      <p>Or paste URLs below. One image URL per line.</p>
                      {uploadError && <p className="text-error text-sm">{uploadError}</p>}
                    </div>
                  </div>
                  <textarea value={form.image_urls} onChange={e=>setForm({...form,image_urls:e.target.value})} className="w-full px-md py-sm rounded-lg border border-outline-variant bg-surface-container-lowest font-body-md" placeholder="https://...\nhttps://..." rows={3}/>
                </div>
              </section>
              <section className="space-y-lg border border-outline-variant rounded-xl p-xl">
                <div className="flex items-center justify-between"><div className="flex items-center gap-sm"><span className="material-symbols-outlined text-primary" style={{fontVariationSettings:"'FILL' 1"}}>layers</span><h2 className="font-headline-md text-headline-md text-on-surface">Variants</h2></div>
                  <button type="button" onClick={()=>setForm({...form,variants:[...form.variants,{name:'',options:''}]})} className="text-primary font-label-md flex items-center gap-xs hover:underline"><span className="material-symbols-outlined text-body-md">add_circle</span>Add Variant Type</button></div>
                <div className="space-y-md">
                  {form.variants.map((v,i)=>(
                    <div key={i} className="p-md rounded-xl border border-outline-variant bg-surface-container-low flex flex-col gap-md">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-md w-full">
                          <input value={v.name} onChange={e=>{const n=[...form.variants];n[i]={...v,name:e.target.value};setForm({...form,variants:n})}} placeholder="Variant Name" className="bg-transparent border-none font-headline-md p-0 w-40 border-b border-outline focus:ring-0"/>
                          <input value={v.options} onChange={e=>{const n=[...form.variants];n[i]={...v,options:e.target.value};setForm({...form,variants:n})}} placeholder="Options separated by comma" className="bg-transparent border-none font-headline-md p-0 flex-1 border-b border-outline focus:ring-0"/>
                        </div>
                        <button type="button" onClick={()=>setForm({...form,variants:form.variants.filter((_,idx)=>idx!==i)})} className="text-error hover:bg-error-container/20 p-sm rounded-full transition-colors"><span className="material-symbols-outlined">delete</span></button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              <div className="flex items-center justify-end gap-md">
                <button type="button" onClick={()=>navigate('/app/products')} className="px-xl py-md text-on-surface-variant font-label-md hover:bg-surface-container-high rounded-lg transition-colors">Cancel</button>
                <button disabled={submitting} type="submit" className="px-2xl py-md bg-primary text-on-primary rounded-lg font-headline-md shadow-md hover:brightness-110 transition-all active:scale-95">{submitting?'Saving…':'Save Changes'}</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  )
}
