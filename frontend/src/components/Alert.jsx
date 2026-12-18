const STYLES = {
  error: 'bg-red-50 text-red-700 ring-red-200',
  success: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  info: 'bg-indigo-50 text-indigo-800 ring-indigo-200',
}

export default function Alert({ type = 'info', children }) {
  if (!children) return null
  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={`rounded-lg px-4 py-3 text-sm ring-1 ring-inset ${STYLES[type]}`}>
      {children}
    </div>
  )
}

export function FieldError({ messages }) {
  if (!messages?.length) return null
  return <p className="mt-1.5 text-sm text-red-600">{messages.join(' ')}</p>
}
