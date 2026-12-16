import { apiClient } from './client'
import type { ManagerReview, MyReview, PaginatedResponse, ReviewStatus } from '../types'

export interface CreateReviewPayload {
  service: number
  rating: number
  text: string
}

export interface UpdateReviewPayload {
  rating: number
  text: string
}

export const reviewsApi = {
  async createReview(payload: CreateReviewPayload): Promise<MyReview> {
    const res = await apiClient.post<MyReview>('/reviews/', payload)
    return res.data
  },

  async getMyReviews(): Promise<MyReview[]> {
    const res = await apiClient.get<MyReview[]>('/reviews/mine/')
    return res.data
  },

  async updateReview(id: number, payload: UpdateReviewPayload): Promise<MyReview> {
    const res = await apiClient.patch<MyReview>(`/reviews/${id}/`, payload)
    return res.data
  },

  async deleteReview(id: number): Promise<void> {
    await apiClient.delete(`/reviews/${id}/`)
  },

  async getManagerReviews(params: {
    status?: ReviewStatus | ''
    search?: string
    page?: number
  } = {}): Promise<PaginatedResponse<ManagerReview>> {
    const cleanParams: Record<string, string | number> = {}
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') cleanParams[k] = v
    })
    const res = await apiClient.get<PaginatedResponse<ManagerReview>>('/manager/reviews/', {
      params: cleanParams,
    })
    return res.data
  },

  async publishReview(id: number): Promise<ManagerReview> {
    const res = await apiClient.post<ManagerReview>(`/manager/reviews/${id}/publish/`)
    return res.data
  },

  async rejectReview(id: number, rejection_reason: string): Promise<ManagerReview> {
    const res = await apiClient.post<ManagerReview>(`/manager/reviews/${id}/reject/`, {
      rejection_reason,
    })
    return res.data
  },
}
