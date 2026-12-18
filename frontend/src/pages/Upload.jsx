import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../auth'
import Alert from '../components/Alert'
import CopyButton from '../components/CopyButton'
import { timeAgo } from '../utils'

const MAX_MB = 5

export default function Upload() {
  const { user, loading } = useAuth()
  const [uploads, setUploads] = useState([])
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    if (user) api.listUploads().then(setUploads).catch((e) => setError(e.message))
  }, [user])

  async function uploadFiles(files) {
    setError('')
    setBusy(true)
    for (const file of files) {
      if (file.size > MAX_MB * 1024 * 1024) {
        setError(`"${file.name}" is bigger than ${MAX_MB} MB.`)
        continue
      }
      try {
        const saved = await api.upload(file)
        setUploads((list) => [saved, ...list])
      } catch (e) {
        setError(`"${file.name}": ${e.message}`)
      }
    }
    setBusy(false)
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    uploadFiles([...e.dataTransfer.files])
  }

  if (loading) return null
  if (!user) {
    return (
      <div className="card mx-auto max-w-lg px-6 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">Log in to upload files</h1>
        <p className="mt-2 text-sm text-slate-600">You need an account to upload and share files.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/login" className="btn btn-secondary">Log in</Link>
          <Link to="/signup" className="btn btn-primary">Sign up</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Upload files</h1>
        <p className="mt-1 text-sm text-slate-600">Share any file up to {MAX_MB} MB with a link.</p>
      </div>

      <button
        type="button"
        onClick={() => inputRef.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        disabled={busy}
        className={`flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-16 text-center transition ${
          dragging ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 bg-white hover:border-indigo-400 hover:bg-slate-50'
        }`}
      >
        <svg viewBox="0 0 24 24" className="size-10 text-indigo-500" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3" />
        </svg>
        <span className="mt-3 text-sm font-semibold text-slate-800">{busy ? 'Uploading…' : 'Drop files here or click to choose'}</span>
        <span className="mt-1 text-xs text-slate-500">Max {MAX_MB} MB per file</span>
      </button>
      <input ref={inputRef} type="file" multiple className="hidden"
        onChange={(e) => { uploadFiles([...e.target.files]); e.target.value = '' }} />

      <Alert type="error">{error}</Alert>

      <section className="card divide-y divide-slate-100">
        <h2 className="px-5 py-3 text-sm font-semibold text-slate-700">Your uploads</h2>
        {uploads.length === 0 && <p className="px-5 py-6 text-sm text-slate-500">Nothing uploaded yet.</p>}
        {uploads.map((u) => {
          const link = new URL(u.url, window.location.origin).href
          return (
            <div key={u.id} className="flex items-center gap-3 px-5 py-3">
              <div className="min-w-0 flex-1">
                <a href={link} target="_blank" rel="noreferrer" className="block truncate text-sm font-medium text-slate-800 hover:text-indigo-600">{u.name}</a>
                {u.uploaded_at && <p className="text-xs text-slate-500">{timeAgo(u.uploaded_at)}</p>}
              </div>
              <CopyButton text={link} label="Copy link" />
            </div>
          )
        })}
      </section>
    </div>
  )
}
