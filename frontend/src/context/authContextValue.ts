import { createContext } from 'react'
import type { LoginPayload, RegisterPayload, UpdateProfilePayload } from '../api/auth'
import type { User } from '../types'

export interface AuthContextValue {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  isManager: boolean
  login: (payload: LoginPayload) => Promise<User>
  register: (payload: RegisterPayload) => Promise<User>
  logout: () => void
  updateProfile: (payload: UpdateProfilePayload) => Promise<User>
  refreshUser: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
