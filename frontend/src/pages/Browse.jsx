import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../api'
import Alert from '../components/Alert'
import SnipCard from '../components/SnipCard'

export default function Browse() {
  const [params, setParams] = useSearchParams()
  const search = params.get('q') || ''
  const [query, setQuery] = useState(search)
  const [snips, setSnips] = useState(null)
  const [error, setError] = useState('')

  // Reload whenever the ?q= part of the address changes.
  useEffect(() => {
    setQuery(search)
    setSnips(null)
    setError('')
    api.listSnips({ search }).then(setSnips).catch((e) => setError(e.message))
  }, [search])

  function handleSubmit(e) {
    e.preventDefault()
    setParams(query.trim() ? { q: query.trim() } : {})
  }

  async function handleDelete(snip) {
    if (!window.confirm(`Delete "${snip.title}"? This can't be undone.`)) return
    try {
      await api.deleteSnip(snip.link_code)
      setSnips((list) => list.filter((s) => s.link_code !== snip.link_code))
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{search ? `Results for “${search}”` : 'All snippets'}</h1>
          <p className="mt-1 text-sm text-slate-600">
            {snips ? `${snips.length} snippet${snips.length === 1 ? '' : 's'}` : 'Loading…'}
          </p>
        </div>
        <form onSubmit={handleSubmit} className="flex w-full gap-2 sm:w-96">
          <input className="input" type="search" placeholder="Search title or secret code…" value={query}
            onChange={(e) => setQuery(e.target.value)} aria-label="Search snippets" />
          <button className="btn btn-primary">Search</button>
        </form>
      </div>

      <div className="mt-6 space-y-4">
        <Alert type="error">{error}</Alert>
        {snips?.length === 0 && (
          <div className="card px-6 py-16 text-center">
            <p className="text-slate-600">{search ? 'No snippets match your search.' : 'No snippets yet.'}</p>
            <Link to="/" className="btn btn-primary mt-4">Create a snippet</Link>
          </div>
        )}
        <div className="grid gap-4 lg:grid-cols-2">
          {snips?.map((s) => <SnipCard key={s.link_code} snip={s} onDelete={handleDelete} />)}
        </div>
      </div>
    </div>
  )
}
