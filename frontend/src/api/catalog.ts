import { apiClient } from './client'
import type {
  PaginatedResponse,
  ServiceCategory,
  ServiceDetail,
  ServiceItem,
  ServiceReview,
} from '../types'

export interface ServicesQueryParams {
  category?: string
  price_min?: string
  price_max?: string
  duration?: string
  car_class?: string
  min_rating?: string
  is_popular?: string
  search?: string
  ordering?: string
  page?: number
}

export const catalogApi = {
  async getCategories(): Promise<ServiceCategory[]> {
    const res = await apiClient.get<ServiceCategory[]>('/categories/')
    return res.data
  },

  async getServices(params: ServicesQueryParams = {}): Promise<PaginatedResponse<ServiceItem>> {
    const cleanParams: Record<string, string | number> = {}
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        cleanParams[key] = val
      }
    })
    const res = await apiClient.get<PaginatedResponse<ServiceItem>>('/services/', {
      params: cleanParams,
    })
    return res.data
  },

  async getService(slug: string): Promise<ServiceDetail> {
    const res = await apiClient.get<ServiceDetail>(`/services/${slug}/`)
    return res.data
  },

  async getServiceReviews(
    slug: string,
    params: { ordering?: string; page?: number; page_size?: number } = {},
  ): Promise<PaginatedResponse<ServiceReview>> {
    const res = await apiClient.get<PaginatedResponse<ServiceReview>>(
      `/services/${slug}/reviews/`,
      { params },
    )
    return res.data
  },
}
