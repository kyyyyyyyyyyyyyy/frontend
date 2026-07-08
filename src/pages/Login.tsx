import { useState, type FormEvent, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

type LoginFormShape = { email: string; password: string; name: string; confirm: string }

export default function Login() {
  const navigate = useNavigate()
  const { login, register, error, loading } = useAuth()
  const [form, setForm] = useState<LoginFormShape>({ email: '', password: '', name: '', confirm: '' })
  const [showPw, setShowPw] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [isRegister, setIsRegister] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)

  const onChange = (key: keyof LoginFormShape) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }))

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    setSuccess(null)
    try {
      if (isRegister) {
        await register({ name: form.name, email: form.email, password: form.password })
        setSuccess('Account created successfully. Redirecting...')
      } else {
        await login({ email: form.email, password: form.password })
        setSuccess('Signed in successfully. Redirecting...')
      }
      navigate('/app/dashboard', { replace: true })
    } catch {
      // error already handled in context
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen overflow-x-hidden flex items-stretch font-body-md text-on-surface">
      <main className="w-full flex flex-col md:flex-row min-h-screen">
        <section className="hidden md:flex md:w-1/2 bg-primary relative overflow-hidden p-margin flex-col justify-between">
          <div className="relative z-10">
            <div className="flex items-center gap-sm">
              <span className="material-symbols-outlined text-primary-fixed text-[32px]">inventory_2</span>
              <span className="font-headline-lg text-primary-fixed tracking-tight">InvTrack</span>
            </div>
          </div>
          <div className="relative z-10 max-w-md">
            <h1 className="font-display text-on-primary-container mb-lg">Simplify Your Inventory Management</h1>
            <p className="font-body-lg text-primary-fixed/80 leading-relaxed">
              Efficiently track, manage, and scale your product catalog with precision. Built for high-growth enterprises who demand technical excellence.
            </p>
          </div>
          <div className="relative z-10">
            <div className="flex gap-md items-center">
              <div className="w-12 h-12 rounded-lg bg-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-primary-fixed">verified_user</span>
              </div>
              <div>
                <p className="font-label-md text-primary-fixed uppercase tracking-widest">Enterprise Ready</p>
                <p className="font-body-md text-primary-fixed/60">Trusted by over 5,000+ businesses</p>
              </div>
            </div>
          </div>
          <div className="absolute bottom-[-100px] right-[-100px] w-80 h-80 border-[40px] border-primary-container rounded-full opacity-20" />
          <div className="absolute top-[20%] right-[-50px] w-40 h-40 bg-secondary rounded-xl rotate-12 opacity-10" />
        </section>

        <section className="w-full md:w-1/2 bg-surface flex flex-col items-center justify-center p-gutter relative">
          <div className="md:hidden absolute top-margin left-margin flex items-center gap-xs">
            <span className="material-symbols-outlined text-primary text-[28px]">inventory_2</span>
            <span className="font-headline-md text-primary">InvTrack</span>
          </div>

          <div className="w-full max-w-[440px] glass-card p-xl md:p-2xl rounded-xl border border-outline-variant shadow-[0_32px_64px_-16px_rgba(0,92,85,0.08)]">
            <header className="text-center mb-2xl">
              <h2 className="font-headline-lg text-on-surface mb-xs">
                {isRegister ? 'Create Account' : 'Welcome Back'}
              </h2>
              <p className="font-body-md text-on-surface-variant">
                {isRegister ? 'Sign up to start managing your inventory' : 'Sign in to continue managing your application'}
              </p>
            </header>

            <form onSubmit={onSubmit} className="space-y-lg" noValidate>
              {isRegister && (
                <div className="space-y-xs">
                  <label className="font-label-md text-on-surface-variant" htmlFor="name">Full Name</label>
                  <input
                    id="name"
                    name="name"
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-md py-sm font-body-md text-on-surface placeholder:text-outline focus:border-primary transition-all duration-200"
                    placeholder="Enter your full name"
                    required
                    type="text"
                    value={form.name}
                    onChange={onChange('name')}
                  />
                </div>
              )}

              <div className="space-y-xs">
                <label className="font-label-md text-on-surface-variant" htmlFor="email">Email Address</label>
                <input
                  id="email"
                  name="email"
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-md py-sm font-body-md text-on-surface placeholder:text-outline focus:border-primary transition-all duration-200"
                  placeholder="Enter your email"
                  required
                  type="email"
                  value={form.email}
                  onChange={onChange('email')}
                />
              </div>

              <div className="space-y-xs">
                <label className="font-label-md text-on-surface-variant" htmlFor="password">Password</label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-md py-sm pr-[44px] font-body-md text-on-surface placeholder:text-outline focus:border-primary transition-all duration-200"
                    placeholder="Enter your password"
                    required
                    type={showPw ? 'text' : 'password'}
                    value={form.password}
                    onChange={onChange('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-md top-1/2 -translate-y-1/2 text-outline hover:text-primary transition-colors duration-200 flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined">{showPw ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
              </div>

              {isRegister && (
                <div className="space-y-xs">
                  <label className="font-label-md text-on-surface-variant" htmlFor="confirm">Confirm Password</label>
                  <input
                    id="confirm"
                    name="confirm"
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-md py-sm font-body-md text-on-surface placeholder:text-outline focus:border-primary transition-all duration-200"
                    placeholder="Repeat your password"
                    required
                    type={showPw ? 'text' : 'password'}
                    value={form.confirm}
                    onChange={onChange('confirm')}
                  />
                </div>
              )}

              <button
                disabled={submitting || loading}
                className="w-full bg-primary hover:bg-primary-container text-white font-headline-md py-md rounded-lg shadow-sm hover:shadow-md active:scale-[0.98] transition-all duration-200 mt-md disabled:opacity-70"
                type="submit"
              >
                {submitting || loading ? 'Please wait…' : isRegister ? 'Create Account' : 'Sign In'}
              </button>
            </form>

            <footer className="mt-2xl text-center">
              <p className="font-body-md text-on-surface-variant">
                {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
                <button
                  type="button"
                  onClick={() => { setIsRegister((v) => !v); setSuccess(null) }}
                  className="text-primary font-semibold hover:underline decoration-primary/30 underline-offset-4 transition-all"
                >
                  {isRegister ? 'Sign In' : 'Create Account'}
                </button>
              </p>
            </footer>
          </div>

          {error && (
            <div className="mt-4 max-w-[440px] w-full">
              <div className="rounded-lg border border-error/30 bg-error-container px-md py-sm text-sm text-on-error-container">{error}</div>
            </div>
          )}

          {success && (
            <div className="mt-4 max-w-[440px] w-full">
              <div className="rounded-lg border border-secondary/30 bg-secondary-container px-md py-sm text-sm text-on-secondary-fixed">{success}</div>
            </div>
          )}

          <div className="hidden md:block absolute bottom-gutter right-gutter">
            <p className="font-label-md text-outline uppercase tracking-widest opacity-40">System Version 4.2.1-stable</p>
          </div>
        </section>
      </main>
    </div>
  )
}
