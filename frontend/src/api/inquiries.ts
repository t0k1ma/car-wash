import { apiClient } from './client'
import type {
  InquiryDetail,
  InquiryListItem,
  InquiryStatus,
  InquiryType,
  ManagerStats,
  PaginatedResponse,
} from '../types'

export interface CreateInquiryPayload {
  subject: string
  message: string
  inquiry_type: InquiryType
  service_slug?: string | null
}

export interface ManagerInquiryUpdatePayload {
  action?: 'take'
  status?: InquiryStatus
  staff_reply?: string
  comment?: string
}

export const inquiriesApi = {
  async createInquiry(payload: CreateInquiryPayload): Promise<InquiryDetail> {
    const res = await apiClient.post<InquiryDetail>('/inquiries/', payload)
    return res.data
  },

  async getMyInquiries(): Promise<InquiryListItem[]> {
    const res = await apiClient.get<InquiryListItem[]>('/inquiries/mine/')
    return res.data
  },

  async getInquiryDetail(id: number): Promise<InquiryDetail> {
    const res = await apiClient.get<InquiryDetail>(`/inquiries/${id}/`)
    return res.data
  },

  async getManagerInquiries(params: {
    status?: InquiryStatus | ''
    inquiry_type?: InquiryType | ''
    assigned_to?: string
    date_from?: string
    date_to?: string
    search?: string
    page?: number
  } = {}): Promise<PaginatedResponse<InquiryListItem>> {
    const cleanParams: Record<string, string | number> = {}
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') cleanParams[k] = v
    })
    const res = await apiClient.get<PaginatedResponse<InquiryListItem>>('/manager/inquiries/', {
      params: cleanParams,
    })
    return res.data
  },

  async getManagerInquiryDetail(id: number): Promise<InquiryDetail> {
    const res = await apiClient.get<InquiryDetail>(`/manager/inquiries/${id}/`)
    return res.data
  },

  async updateManagerInquiry(id: number, payload: ManagerInquiryUpdatePayload): Promise<InquiryDetail> {
    const res = await apiClient.patch<InquiryDetail>(`/manager/inquiries/${id}/`, payload)
    return res.data
  },

  async getManagerStats(): Promise<ManagerStats> {
    const res = await apiClient.get<ManagerStats>('/manager/stats/')
    return res.data
  },
}
