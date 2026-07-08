import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const onLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-outline-variant/60">
        <div className="mx-auto max-w-6xl px-md py-md flex items-center justify-between">
          <span className="font-headline-lg text-primary">InvTrack</span>
          <button onClick={onLogout} className="rounded-lg border border-outline-variant px-md py-sm text-sm hover:bg-surface-container-low">Logout</button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl p-gutter">
        <h2 className="font-headline-lg text-on-surface">Dashboard</h2>
        <p className="font-body-md text-on-surface-variant">Signed in as <span className="font-semibold text-on-surface">{user?.email || 'Unknown'}</span></p>
      </main>
    </div>
  )
}
