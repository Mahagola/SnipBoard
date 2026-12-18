import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, ApiError } from '../api'
import { useAuth } from '../auth'
import Alert, { FieldError } from '../components/Alert'
import RecentSnips from '../components/RecentSnips'

const CODE_PATTERN = /^[0-9a-zA-Z]{0,8}$/

export default function NewSnip() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [languages, setLanguages] = useState([])
  const [form, setForm] = useState({ title: '', text: '', link_code: '', lang: 'text' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.languages().then(setLanguages).catch(() => setLanguages([{ value: 'text', label: 'Plain text' }]))
  }, [])

  const codeLooksWrong = !CODE_PATTERN.test(form.link_code)

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value })
  }

  // Let the Tab key insert spaces in the code box instead of leaving it.
  function handleCodeKeyDown(e) {
    if (e.key !== 'Tab' || e.shiftKey) return
    e.preventDefault()
    const el = e.target
    const { selectionStart: start, selectionEnd: end } = el
    const text = form.text.slice(0, start) + '    ' + form.text.slice(end)
    setForm({ ...form, text })
    requestAnimationFrame(() => el.setSelectionRange(start + 4, start + 4))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setErrors({})
    try {
      const snip = await api.createSnip(form)
      navigate(`/p/${snip.link_code}`, { state: { created: true } })
    } catch (err) {
      setErrors(err instanceof ApiError ? err.fields : { non_field_errors: [err.message] })
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <section>
        <h1 className="text-2xl font-bold text-slate-900">Share a code snippet</h1>
        <p className="mt-1 text-sm text-slate-600">
          Paste your code, pick a language, and get a link you can send to anyone.
        </p>

        <form onSubmit={handleSubmit} className="card mt-6 space-y-5 p-6" noValidate>
          <Alert type="error">{errors.non_field_errors?.join(' ')}</Alert>

          <div>
            <label htmlFor="text" className="label">Code</label>
            <textarea
              id="text"
              required
              rows={14}
              spellCheck={false}
              value={form.text}
              onChange={update('text')}
              onKeyDown={handleCodeKeyDown}
              placeholder="Paste or type your code here…"
              className={`input resize-y bg-slate-900 font-mono text-[13px] leading-relaxed text-slate-100 placeholder:text-slate-500 ${errors.text ? 'input-error' : ''}`}
            />
            <FieldError messages={errors.text} />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="title" className="label">Title</label>
              <input id="title" className={`input ${errors.title ? 'input-error' : ''}`} maxLength={40}
                placeholder="Untitled" value={form.title} onChange={update('title')} />
              <FieldError messages={errors.title} />
            </div>
            <div>
              <label htmlFor="lang" className="label">Language</label>
              <select id="lang" className={`input ${errors.lang ? 'input-error' : ''}`} value={form.lang} onChange={update('lang')}>
                {languages.map((l) => (
                  <option key={l.value} value={l.value}>{l.label}</option>
                ))}
              </select>
              <FieldError messages={errors.lang} />
            </div>
          </div>

          <div>
            <label htmlFor="link_code" className="label">
              Secret code <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input id="link_code" className={`input font-mono ${errors.link_code || codeLooksWrong ? 'input-error' : ''}`}
              maxLength={8} placeholder="e.g. myfunc1" value={form.link_code} onChange={update('link_code')} />
            {codeLooksWrong ? (
              <FieldError messages={['Use up to 8 letters or numbers (no spaces or symbols).']} />
            ) : errors.link_code ? (
              <FieldError messages={errors.link_code} />
            ) : (
              <p className="mt-1.5 text-xs text-slate-500">
                Your snippet's link will be <span className="font-mono">/p/{form.link_code || 'random'}</span>. Leave empty to get a random code.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t border-slate-100 pt-5">
            <button className="btn btn-primary" disabled={saving || codeLooksWrong || !form.text.trim()}>
              {saving ? 'Saving…' : 'Create snippet'}
            </button>
            {!user && (
              <p className="text-xs text-slate-500">
                You're not logged in, so you won't be able to delete this later.{' '}
                <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-500">Log in</Link>
              </p>
            )}
          </div>
        </form>
      </section>

      <RecentSnips />
    </div>
  )
}
