import { createContext, useContext, useEffect, useState } from 'react'
import { api } from './api'

// Keeps track of who is logged in, so any component can call useAuth().
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null) // { username } or null
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .me()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  const value = {
    user,
    loading,
    login: async (username, password) => setUser((await api.login(username, password)).user),
    signup: async (data) => setUser((await api.signup(data)).user),
    logout: async () => {
      await api.logout()
      setUser(null)
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
