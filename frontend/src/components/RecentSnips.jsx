import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { timeAgo } from '../utils'

// Sidebar: a search box plus the latest snippets.
export default function RecentSnips() {
  const [snips, setSnips] = useState(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    api.listSnips({ limit: 8 }).then(setSnips).catch((e) => setError(e.message))
  }, [])

  function handleSearch(e) {
    e.preventDefault()
    navigate(query.trim() ? `/all?q=${encodeURIComponent(query.trim())}` : '/all')
  }

  return (
    <aside className="card p-5">
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          className="input"
          type="search"
          placeholder="Search title or code…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search snippets"
        />
        <button className="btn btn-secondary">Search</button>
      </form>

      <h2 className="mt-6 mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">Recent snippets</h2>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {!snips && !error && <p className="text-sm text-slate-400">Loading…</p>}
      {snips?.length === 0 && <p className="text-sm text-slate-500">No snippets yet. Be the first!</p>}
      <ul className="-mx-2">
        {snips?.map((s) => (
          <li key={s.link_code}>
            <Link to={`/p/${s.link_code}`} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-slate-50">
              <span className="grid size-8 shrink-0 place-items-center rounded-md bg-slate-100 font-mono text-[10px] font-semibold text-slate-600">
                {s.lang === 'text' ? 'TXT' : s.lang_label.slice(0, 3).toUpperCase()}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-slate-800">{s.title}</span>
                <span className="block text-xs text-slate-500">{timeAgo(s.updated_at)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link to="/all" className="mt-3 block text-sm font-medium text-indigo-600 hover:text-indigo-500">
        See all snippets →
      </Link>
    </aside>
  )
}
