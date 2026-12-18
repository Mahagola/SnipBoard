import { Link } from 'react-router-dom'
import { timeAgo } from '../utils'
import CodeBlock from './CodeBlock'

export default function SnipCard({ snip, onDelete }) {
  return (
    <article className="card flex flex-col overflow-hidden">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 pt-4 pb-3">
        <Link to={`/p/${snip.link_code}`} className="text-base font-semibold text-slate-900 hover:text-indigo-600">
          {snip.title}
        </Link>
        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">{snip.lang_label}</span>
        <span className="ml-auto text-xs text-slate-500">
          {snip.author ? `by ${snip.author} · ` : ''}
          {timeAgo(snip.updated_at)}
        </span>
      </div>
      <div className="px-3">
        <CodeBlock code={snip.text} language={snip.lang} maxLines={8} />
      </div>
      <div className="mt-auto flex items-center gap-2 px-5 py-3">
        <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">{snip.link_code}</code>
        <div className="ml-auto flex gap-2">
          {snip.is_owner && onDelete && (
            <button onClick={() => onDelete(snip)} className="btn btn-danger btn-sm">Delete</button>
          )}
          <Link to={`/p/${snip.link_code}`} className="btn btn-secondary btn-sm">Open →</Link>
        </div>
      </div>
    </article>
  )
}
