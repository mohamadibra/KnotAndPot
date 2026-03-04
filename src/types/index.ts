import { Timestamp } from 'firebase/firestore'

export type ProductCategory = 'macrame' | 'gypsum' | 'plants'

export interface Product {
  id: string
  name: string
  description: string // HTML rich text
  price: number
  currency: string
  category: ProductCategory
  images: string[]
  modelUrl: string | null
  isPublished: boolean
  isFeatured: boolean
  createdAt: Timestamp | Date
  updatedAt: Timestamp | Date
}

export interface ProductFormData {
  name: string
  description: string
  price: number
  currency: string
  category: ProductCategory
  isPublished: boolean
  isFeatured: boolean
  existingImages?: string[]
  newImageFiles?: File[]
  newModelFile?: File | null
  existingModelUrl?: string | null
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string
}

export interface ContactMessage {
  id: string
  name: string
  email: string
  subject: string
  message: string
  isRead: boolean
  createdAt: Timestamp | Date
}

export interface AdminUser {
  email: string
  role: 'admin'
}

export type SortOption = 'newest' | 'price-asc' | 'price-desc'

export interface FilterOptions {
  category: ProductCategory | 'all'
  sort: SortOption
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
}

export interface PaginationResult<T> {
  items: T[]
  total: number
  hasMore: boolean
  lastId?: string
}
