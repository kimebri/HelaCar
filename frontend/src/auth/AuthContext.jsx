import { createContext, useContext, useState } from 'react'
import { api } from '../api'

const AuthContext = createContext(null)
const KEY = 'helacare-auth'

function loadUser() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function saveUser(u) {
  try {
    if (u) localStorage.setItem(KEY, JSON.stringify(u))
    else localStorage.removeItem(KEY)
  } catch {
    // storage not available: login still works until refresh
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser)

  const finish = (data) => {
    setUser(data)
    saveUser(data)
    return data
  }

  const login = async (email, password) =>
    finish(await api('/api/auth/login', { method: 'POST', body: { email, password } }))

  const register = async (form) =>
    finish(await api('/api/auth/register', { method: 'POST', body: form }))

  const logout = () => {
    setUser(null)
    saveUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}