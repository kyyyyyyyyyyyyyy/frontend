import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <Sidebar />
      <main className="ml-[240px] min-h-screen">
        <Outlet />
      </main>
    </div>
  )
}
