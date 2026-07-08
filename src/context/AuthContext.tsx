import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { api } from '../config/api'
import type { User, AuthResponse } from '../types/auth'

interface AuthContextValue {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  loading: boolean
  error: string | null
  login: (payload: { email: string; password: string }) => Promise<AuthResponse>
  register: (payload: { name: string; email: string; password: string }) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const raw = typeof window !== 'undefined' ? localStorage.getItem('user') : null
    return raw ? (JSON.parse(raw) as User) : null
  })
  const [token, setToken] = useState<string | null>(() => typeof window !== 'undefined' ? localStorage.getItem('token') : null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const isAuthenticated = Boolean(token && user)

  async function syncSession() {
    try {
      const { data } = await api.get('/auth/me')
      if (data?.success && data.data?.email) {
        setUser({
          id: String(data.data.id),
          email: String(data.data.email),
          role: data.data.role ? String(data.data.role) : undefined
        })
      }
    } catch {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      setUser(null)
      setToken(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (typeof window !== 'undefined' && localStorage.getItem('token')) {
      syncSession()
    } else {
      setLoading(false)
    }
  }, [])

  async function login({ email, password }: { email: string; password: string }): Promise<AuthResponse> {
    setError(null)
    try {
      const { data } = await api.post('/auth/login', { email, password })
      const auth: AuthResponse = data.data
      localStorage.setItem('token', auth.token)
      localStorage.setItem('user', JSON.stringify(auth.user))
      setToken(auth.token)
      setUser(auth.user)
      return auth
    } catch (err) {
      const msg =
        typeof err === 'object' && err !== null && 'response' in err
          ? (err as any).response?.data?.message || 'Login failed'
          : 'Login failed'
      setError(String(msg))
      throw err
    }
  }

  async function register({ name, email, password }: { name: string; email: string; password: string }) {
    setError(null)
    try {
      await api.post('/auth/register', { name, email, password })
      await login({ email, password })
    } catch (err) {
      const msg =
        typeof err === 'object' && err !== null && 'response' in err
          ? (err as any).response?.data?.message || 'Register failed'
          : 'Register failed'
      setError(String(msg))
      throw err
    }
  }

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{ user, token, isAuthenticated, loading, error, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
