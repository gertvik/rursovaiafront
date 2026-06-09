import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { hashPassword, verifyPassword } from '../utils/crypto'
import {
  clearSession,
  getSessionUserId,
  loadUsers,
  saveUsers,
  setSessionUserId,
} from '../utils/storage'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const id = getSessionUserId()
    if (!id) {
      setReady(true)
      return
    }
    const users = loadUsers()
    const found = users.find((u) => u.id === id)
    setUser(found ?? null)
    if (!found) clearSession()
    setReady(true)
  }, [])

  const login = useCallback(async (email, password) => {
    const users = loadUsers()
    const u = users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase())
    if (!u) return { ok: false, error: 'Пользователь не найден' }
    const match = await verifyPassword(password, u.passwordHash)
    if (!match) return { ok: false, error: 'Неверный пароль' }
    setUser(u)
    setSessionUserId(u.id)
    return { ok: true }
  }, [])

  const register = useCallback(async (name, email, password) => {
    const users = loadUsers()
    const em = email.trim().toLowerCase()
    if (users.some((x) => x.email.toLowerCase() === em)) {
      return { ok: false, error: 'Этот email уже зарегистрирован' }
    }
    const id = crypto.randomUUID()
    const passwordHash = await hashPassword(password)
    const newUser = {
      id,
      name: name.trim(),
      email: em,
      passwordHash,
    }
    saveUsers([...users, newUser])
    setUser(newUser)
    setSessionUserId(id)
    return { ok: true }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    clearSession()
  }, [])

  const value = useMemo(
    () => ({
      user,
      ready,
      login,
      register,
      logout,
    }),
    [user, ready, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
