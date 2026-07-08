import { Outlet } from 'react-router-dom'
import Sidebar from '../../components/layouts/Sidebar'

export default function ProductsLayout() {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="ml-[240px] min-h-screen">
        <Outlet />
      </main>
    </div>
  )
}
