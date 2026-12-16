import { apiClient } from './client'
import type { AuthResponse, User } from '../types'

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  email: string
  name: string
  phone?: string
  password: string
  password_confirm?: string
}

export interface UpdateProfilePayload {
  name: string
  phone: string
}

export const authApi = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const res = await apiClient.post<AuthResponse>('/auth/login/', payload)
    return res.data
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const res = await apiClient.post<AuthResponse>('/auth/register/', payload)
    return res.data
  },

  async getMe(): Promise<User> {
    const res = await apiClient.get<User>('/auth/me/')
    return res.data
  },

  async updateMe(payload: UpdateProfilePayload): Promise<User> {
    const res = await apiClient.patch<User>('/auth/me/', payload)
    return res.data
  },
}
