import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import api from '../api/axios'

export interface Role {
  id: number
  name: 'PATIENT' | 'EMPLOYEE' | 'ADMIN' | string
  description?: string | null
}

export interface User {
  id: number
  first_name: string
  last_name: string
  email: string
  phone?: string | null
  role_id: number
  role?: Role
}

interface AuthContextType {
  user: User | null
  token: string | null
  roleName: string | null
  loading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<User>
  register: (payload: RegisterPayload) => Promise<User>
  logout: () => Promise<void>
  updateUser: (updatedUser: User) => void
}

export interface RegisterPayload {
  first_name: string
  last_name: string
  email: string
  phone?: string
  password: string
  password_confirmation: string
  privacy_accepted?: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('oftalmos_user')
    if (!saved) return null
    try {
      return JSON.parse(saved) as User
    } catch {
      return null
    }
  })

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('oftalmos_token')
  })

  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    const storedToken = localStorage.getItem('oftalmos_token')
    if (!storedToken) {
      setLoading(false)
      return
    }

    api
      .get('/user')
      .then((res) => {
        const fetchedUser: User = res.data.user ?? res.data
        setUser(fetchedUser)
        localStorage.setItem('oftalmos_user', JSON.stringify(fetchedUser))
      })
      .catch(() => {
        setToken(null)
        setUser(null)
        localStorage.removeItem('oftalmos_token')
        localStorage.removeItem('oftalmos_user')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const saveSession = (newToken: string, newUser: User) => {
    setToken(newToken)
    setUser(newUser)
    localStorage.setItem('oftalmos_token', newToken)
    localStorage.setItem('oftalmos_user', JSON.stringify(newUser))
  }

  const login = async (email: string, password: string): Promise<User> => {
    const res = await api.post('/login', { email, password })
    const loggedUser: User = res.data.user
    saveSession(res.data.token, loggedUser)
    return loggedUser
  }

  const register = async (payload: RegisterPayload): Promise<User> => {
    const res = await api.post('/register', payload)
    const registeredUser: User = res.data.user
    saveSession(res.data.token, registeredUser)
    return registeredUser
  }

  const logout = async (): Promise<void> => {
    try {
      await api.post('/logout')
    } catch {
      // ignorišemo grešku ako token više nije važeći na serveru
    } finally {
      setToken(null)
      setUser(null)
      localStorage.removeItem('oftalmos_token')
      localStorage.removeItem('oftalmos_user')
    }
  }

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser)
    localStorage.setItem('oftalmos_user', JSON.stringify(updatedUser))
  }

  const roleName = user?.role?.name ?? null

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        roleName,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth mora da se koristi unutar AuthProvider komponente.')
  }
  return ctx
}