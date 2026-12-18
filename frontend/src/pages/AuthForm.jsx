import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ApiError } from '../api'
import { useAuth } from '../auth'
import Alert, { FieldError } from '../components/Alert'

// One component for both the Log in and Sign up pages.
export default function AuthForm({ mode }) {
  const isSignup = mode === 'signup'
  const { user, login, signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '', confirm_password: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/" replace />

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setErrors({})
    try {
      if (isSignup) await signup(form)
      else await login(form.username, form.password)
      navigate('/')
    } catch (err) {
      setErrors(err instanceof ApiError ? err.fields : { non_field_errors: [err.message] })
      setBusy(false)
    }
  }

  const field = (name, label, type = 'text', autoComplete) => (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      <input id={name} type={type} autoComplete={autoComplete} required value={form[name]} onChange={update(name)}
        className={`input ${errors[name] ? 'input-error' : ''}`} />
      <FieldError messages={errors[name]} />
    </div>
  )

  return (
    <div className="mx-auto max-w-md">
      <div className="card p-8">
        <h1 className="text-2xl font-bold text-slate-900">{isSignup ? 'Create your account' : 'Welcome back'}</h1>
        <p className="mt-1 text-sm text-slate-600">
          {isSignup ? 'Sign up to keep track of and delete your snippets.' : 'Log in to manage your snippets.'}
        </p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Alert type="error">{errors.non_field_errors?.join(' ')}</Alert>
          {field('username', 'Username', 'text', 'username')}
          {field('password', 'Password', 'password', isSignup ? 'new-password' : 'current-password')}
          {isSignup && field('confirm_password', 'Confirm password', 'password', 'new-password')}
          <button className="btn btn-primary w-full" disabled={busy}>
            {busy ? 'Please wait…' : isSignup ? 'Sign up' : 'Log in'}
          </button>
        </form>
      </div>
      <p className="mt-4 text-center text-sm text-slate-600">
        {isSignup ? 'Already have an account? ' : "Don't have an account? "}
        <Link to={isSignup ? '/login' : '/signup'} className="font-medium text-indigo-600 hover:text-indigo-500">
          {isSignup ? 'Log in' : 'Sign up'}
        </Link>
      </p>
    </div>
  )
}
