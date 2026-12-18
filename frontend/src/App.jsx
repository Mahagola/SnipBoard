import { Link, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import AuthForm from './pages/AuthForm'
import Browse from './pages/Browse'
import NewSnip from './pages/NewSnip'
import SnipDetail from './pages/SnipDetail'
import Upload from './pages/Upload'

function NotFound() {
  return (
    <div className="card mx-auto max-w-lg px-6 py-16 text-center">
      <h1 className="text-xl font-bold text-slate-900">Page not found</h1>
      <Link to="/" className="btn btn-primary mt-6">Go home</Link>
    </div>
  )
}

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Routes>
          <Route path="/" element={<NewSnip />} />
          <Route path="/all" element={<Browse />} />
          <Route path="/p/:code" element={<SnipDetail />} />
          <Route path="/login" element={<AuthForm mode="login" />} />
          <Route path="/signup" element={<AuthForm mode="signup" />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="py-8 text-center text-xs text-slate-400">SnipBoard · share code snippets with a link</footer>
    </div>
  )
}
