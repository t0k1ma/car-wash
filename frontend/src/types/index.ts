export type UserRole = 'client' | 'manager' | 'admin'

export interface User {
  id: number
  email: string
  name: string
  phone: string
  role: UserRole
  created_at: string
}

export interface AuthResponse {
  access: string
  refresh: string
  user: User
}

export interface ServiceCategory {
  id: number
  name: string
  slug: string
  description: string
  icon: string
  sort_order: number
  services_count: number
}

export type CarClass = 'sedan' | 'suv' | 'van' | 'any'

export interface ServiceItem {
  id: number
  category: ServiceCategory
  name: string
  slug: string
  short_description: string
  price: string
  duration_minutes: number
  car_class: CarClass
  car_class_display: string
  image: string | null
  is_popular: boolean
  average_rating: number
  reviews_count: number
  created_at: string
}

export interface ServiceDetail extends ServiceItem {
  full_description: string
  included_items: string[]
  updated_at: string
  rating_distribution: Record<string, number>
  similar_services: ServiceItem[]
}

export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export type ReviewStatus = 'pending' | 'published' | 'rejected'

export interface ServiceReview {
  id: number
  author_name: string
  rating: number
  text: string
  created_at: string
}

export interface MyReview {
  id: number
  service: {
    id: number
    name: string
    slug: string
    category_name: string
  }
  rating: number
  text: string
  status: ReviewStatus
  status_display: string
  rejection_reason: string
  created_at: string
  updated_at: string
}

export interface ManagerReview {
  id: number
  author: {
    id: number
    name: string
    email: string
  }
  service: {
    id: number
    name: string
    slug: string
    category_name: string
  }
  rating: number
  text: string
  status: ReviewStatus
  status_display: string
  rejection_reason: string
  created_at: string
  updated_at: string
}

export type InquiryType = 'question' | 'complaint' | 'booking' | 'suggestion'
export type InquiryStatus = 'new' | 'in_progress' | 'resolved' | 'rejected'

export interface InquiryStatusLog {
  id: number
  old_status: string
  old_status_display: string
  new_status: InquiryStatus
  new_status_display: string
  changed_by_name: string | null
  changed_at: string
  comment: string
}

export interface InquiryListItem {
  id: number
  subject: string
  inquiry_type: InquiryType
  inquiry_type_display: string
  status: InquiryStatus
  status_display: string
  service: {
    id: number
    name: string
    slug: string
  } | null
  author: {
    id: number
    name: string
    email: string
    phone: string
  }
  assigned_to: {
    id: number
    name: string
    email: string
  } | null
  created_at: string
  updated_at: string
  closed_at: string | null
}

export interface InquiryDetail extends InquiryListItem {
  message: string
  staff_reply: string
  status_logs: InquiryStatusLog[]
}

export interface ManagerStats {
  new_inquiries: number
  in_progress_inquiries: number
  resolved_inquiries: number
  rejected_inquiries: number
  pending_reviews: number
  published_reviews: number
  total_services: number
}
