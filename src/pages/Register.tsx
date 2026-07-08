import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

type RegisterFormShape = { name: string; email: string; password: string; confirm: string }

export default function Register() {
  const { register, error } = useAuth()
  const [form, setForm] = useState<RegisterFormShape>({ name: '', email: '', password: '', confirm: '' })
  const [submitting, setSubmitting] = useState(false)

  const onChange = (key: keyof RegisterFormShape) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((p) => ({ ...p, [key]: e.target.value }))

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await register({ name: form.name, email: form.email, password: form.password })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-gutter">
      <div className="w-full max-w-sm rounded-xl border border-outline-variant bg-white p-2xl shadow-sm">
        <div className="mb-lg">
          <h1 className="font-headline-lg text-on-surface">Create Account</h1>
          <p className="font-body-md text-on-surface-variant">Start using InvTrack today</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-lg">
          <div>
            <label className="mb-xs block font-label-md text-on-surface-variant" htmlFor="name">Name</label>
            <input className="input-field" id="name" name="name" type="text" required value={form.name} onChange={onChange('name')} />
          </div>
          <div>
            <label className="mb-xs block font-label-md text-on-surface-variant" htmlFor="email">Email</label>
            <input className="input-field" id="email" name="email" type="email" required value={form.email} onChange={onChange('email')} />
          </div>
          <div>
            <label className="mb-xs block font-label-md text-on-surface-variant" htmlFor="password">Password</label>
            <input className="input-field" id="password" name="password" type="password" required value={form.password} onChange={onChange('password')} />
          </div>
          <button disabled={submitting} type="submit" className="w-full rounded-lg bg-primary py-md font-headline-md text-white transition-colors hover:bg-primary-container">
            {submitting ? 'Please wait…' : 'Create Account'}
          </button>
        </form>

        {error && (
          <div className="mt-lg rounded-lg border border-error/30 bg-error-container px-md py-sm text-sm text-on-error-container">{error}</div>
        )}

        <p className="mt-lg text-center font-body-md text-on-surface-variant">
          Already have an account?{' '}
          <Link className="text-primary hover:underline" to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
