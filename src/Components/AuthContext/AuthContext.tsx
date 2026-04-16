import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

type User = {
  userId: string
  role?: string
}

type AuthContextType = {
  user: User | null
  isAuthenticated: boolean
  loading: boolean
  refreshMe: () => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)

    const refreshMe = async () => {
        try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/auth/me`, {
            credentials: 'include',
        })
        if (!res.ok) {
            setUser(null)
            return
        }
        const data = await res.json()
        setUser(data)
        } catch {
        setUser(null)
        }
    }

    const logout = async () => {
        try {
        await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/auth/logout`, {
            method: 'POST',
            credentials: 'include',
        })
        } finally {
        setUser(null)
        }
    }

  useEffect(() => {;(async () => {
      await refreshMe()
      setLoading(false)
    })()
  }, [])


  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      loading,
      refreshMe,
      logout,
    }),
    [user, loading],
  )

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}