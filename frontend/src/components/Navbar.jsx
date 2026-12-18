import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 text-lg font-bold text-slate-900">
      <span className="grid size-8 place-items-center rounded-lg bg-indigo-600 text-white">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" />
        </svg>
      </span>
      SnipBoard
    </Link>
  )
}

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
  }`

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  async function handleLogout() {
    await logout()
    setOpen(false)
    navigate('/')
  }

  const links = (
    <>
      <NavLink to="/all" className={linkClass} onClick={() => setOpen(false)}>Browse</NavLink>
      <NavLink to="/upload" className={linkClass} onClick={() => setOpen(false)}>Upload files</NavLink>
    </>
  )

  const authArea = user ? (
    <>
      <span className="text-sm text-slate-500">
        Hi, <span className="font-semibold text-slate-800">{user.username}</span>
      </span>
      <button onClick={handleLogout} className="btn btn-secondary btn-sm">Log out</button>
    </>
  ) : (
    <>
      <Link to="/login" className="btn btn-secondary btn-sm" onClick={() => setOpen(false)}>Log in</Link>
      <Link to="/signup" className="btn btn-primary btn-sm" onClick={() => setOpen(false)}>Sign up</Link>
    </>
  )

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Logo />
        <div className="hidden items-center gap-1 md:flex">{links}</div>
        <div className="ml-auto hidden items-center gap-3 md:flex">
          <Link to="/" className="btn btn-primary btn-sm">+ New snippet</Link>
          <span className="h-6 w-px bg-slate-200" />
          {authArea}
        </div>
        <button
          className="ml-auto rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>
      {open && (
        <div className="flex flex-col gap-2 border-t border-slate-200 px-4 py-3 md:hidden">
          <Link to="/" className="btn btn-primary btn-sm" onClick={() => setOpen(false)}>+ New snippet</Link>
          {links}
          <div className="flex items-center gap-3 pt-2">{authArea}</div>
        </div>
      )}
    </header>
  )
}
