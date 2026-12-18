import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import Alert from '../components/Alert'
import CodeBlock from '../components/CodeBlock'
import CopyButton from '../components/CopyButton'
import { snipUrl, timeAgo } from '../utils'

export default function SnipDetail() {
  const { code } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [snip, setSnip] = useState(null)
  const [error, setError] = useState(null) // { status, message }

  useEffect(() => {
    setSnip(null)
    setError(null)
    api.getSnip(code).then(setSnip).catch((e) => setError({ status: e.status, message: e.message }))
  }, [code])

  async function handleDelete() {
    if (!window.confirm(`Delete "${snip.title}"? This can't be undone.`)) return
    try {
      await api.deleteSnip(snip.link_code)
      navigate('/all')
    } catch (e) {
      setError({ status: e.status, message: e.message })
    }
  }

  if (error?.status === 404) {
    return (
      <div className="card mx-auto max-w-lg px-6 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">Snippet not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          No snippet has the code <span className="font-mono">{code}</span>. Check the link and try again.
        </p>
        <Link to="/all" className="btn btn-primary mt-6">Browse snippets</Link>
      </div>
    )
  }
  if (!snip) {
    return error ? <Alert type="error">{error.message}</Alert> : <p className="text-slate-400">Loading…</p>
  }

  const url = snipUrl(snip.link_code)

  return (
    <div className="space-y-6">
      {location.state?.created && (
        <Alert type="success">Snippet created! Copy the link below to share it.</Alert>
      )}
      <Alert type="error">{error?.message}</Alert>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{snip.title}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">{snip.lang_label}</span>
            {snip.author && <span>by {snip.author}</span>}
            <span title={new Date(snip.updated_at).toLocaleString()}>updated {timeAgo(snip.updated_at)}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <CopyButton text={snip.text} label="Copy code" className="btn btn-primary btn-sm" />
          {snip.is_owner && <button onClick={handleDelete} className="btn btn-danger btn-sm">Delete</button>}
        </div>
      </div>

      <div className="card flex flex-wrap items-center gap-3 p-3 pl-4">
        <span className="text-sm font-medium text-slate-700">Share link</span>
        <input readOnly value={url} onFocus={(e) => e.target.select()}
          className="input min-w-0 flex-1 bg-slate-50 font-mono text-xs" aria-label="Snippet link" />
        <CopyButton text={url} label="Copy link" />
      </div>

      <CodeBlock code={snip.text} language={snip.lang} />
    </div>
  )
}
