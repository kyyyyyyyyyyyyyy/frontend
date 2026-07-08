import { Suspense } from 'react'
import { useRoutes, BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import routes from './routes'

function Router() {
  return useRoutes(routes)
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<div className="flex h-screen items-center justify-center">Loading…</div>}>
          <Router />
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  )
}
