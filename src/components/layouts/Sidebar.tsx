import { NavLink } from 'react-router-dom'

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 h-screen w-[240px] z-50 bg-surface-container-lowest border-r border-outline-variant flex flex-col p-md gap-base">
      <div className="py-lg px-md">
        <h1 className="font-headline-md text-headline-md text-primary tracking-tight">Inventory Pro</h1>
        <p className="font-label-md text-label-md text-on-surface-variant opacity-70">Enterprise Tier</p>
      </div>
      <nav className="flex-1 flex flex-col gap-xs mt-md">
        <NavLink to="/app/dashboard" className={({isActive})=>`flex items-center gap-md px-md py-sm ${isActive?'bg-secondary-container text-on-secondary-container font-semibold rounded-lg':'text-on-surface-variant hover:bg-surface-container-high rounded-lg group'} transition-all duration-200`}>
          <span className="material-symbols-outlined">dashboard</span>
          <span className="font-label-md">Overview</span>
        </NavLink>
        <NavLink to="/app/products" className={({isActive})=>`flex items-center gap-md px-md py-sm ${isActive?'bg-secondary-container text-on-secondary-container font-semibold rounded-lg':'text-on-surface-variant hover:bg-surface-container-high rounded-lg group'} transition-all duration-200`}>
          <span className="material-symbols-outlined" style={{fontVariationSettings:"'FILL' 1"}}>inventory_2</span>
          <span className="font-label-md">Products</span>
        </NavLink>
        <button className="flex items-center gap-md px-md py-sm text-on-surface-variant hover:bg-surface-container-high rounded-lg transition-all duration-200">
          <span className="material-symbols-outlined">settings</span>
          <span className="font-label-md">Settings</span>
        </button>
      </nav>
      <div className="mt-auto flex flex-col gap-md">
        <button onClick={()=>localStorage.clear()} className="w-full py-sm bg-primary text-on-primary rounded-lg font-semibold hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-sm">
          <span className="material-symbols-outlined text-[18px]">logout</span>Sign Out
        </button>
        <hr className="border-outline-variant"/>
        <NavLink to="/app/dashboard" className="flex items-center gap-md px-md py-sm text-on-surface-variant hover:bg-surface-container-high rounded-lg transition-all duration-200">
          <span className="material-symbols-outlined">contact_support</span>
          <span className="font-label-md">Support</span>
        </NavLink>
      </div>
    </aside>
  )
}
