import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi, type LoginPayload, type RegisterPayload, type UpdateProfilePayload } from '../api/auth'
import { clearStoredTokens, getStoredTokens, setStoredTokens } from '../api/client'
import type { User } from '../types'
import { AuthContext, type AuthContextValue } from './authContextValue'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(() => {
    const { access, refresh } = getStoredTokens()
    return Boolean(access || refresh)
  })

  const logout = useCallback(() => {
    clearStoredTokens()
    setUser(null)
  }, [])

  const refreshUser = useCallback(async () => {
    const { access, refresh } = getStoredTokens()
    if (!access && !refresh) {
      setUser(null)
      setIsLoading(false)
      return
    }
    try {
      const me = await authApi.getMe()
      setUser(me)
    } catch {
      clearStoredTokens()
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const { access, refresh } = getStoredTokens()
    if (!access && !refresh) return
    let active = true
    authApi
      .getMe()
      .then((me) => {
        if (active) setUser(me)
      })
      .catch(() => {
        clearStoredTokens()
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const handleForceLogout = () => {
      setUser(null)
    }
    window.addEventListener('auth:logout', handleForceLogout)
    return () => window.removeEventListener('auth:logout', handleForceLogout)
  }, [])

  const login = useCallback(async (payload: LoginPayload) => {
    const data = await authApi.login(payload)
    setStoredTokens(data.access, data.refresh)
    setUser(data.user)
    return data.user
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    const data = await authApi.register(payload)
    setStoredTokens(data.access, data.refresh)
    setUser(data.user)
    return data.user
  }, [])

  const updateProfile = useCallback(async (payload: UpdateProfilePayload) => {
    const updated = await authApi.updateMe(payload)
    setUser(updated)
    return updated
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      isManager: Boolean(user && (user.role === 'manager' || user.role === 'admin')),
      login,
      register,
      logout,
      updateProfile,
      refreshUser,
    }),
    [user, isLoading, login, register, logout, updateProfile, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
