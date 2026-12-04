export interface User {
  id: string
  email: string
  fullName: string
  role: 'hr_admin' | 'hr_assistant' | 'branch_manager' | 'employee'
  siteId: string | null
  siteCode?: string
  isActive: boolean
  emailVerified: boolean
  lastLogin?: string
  createdAt: string
}

export interface Site {
  id: string
  name: string
  code: string
  address?: string
  createdAt: string
}

export interface HRRecord {
  id: string
  empId: string
  employeeName: string
  department?: string
  position?: string
  siteId: string | null
  siteCode?: string
  status: 'active' | 'inactive' | 'terminated' | 'on_leave'
  hireDate?: string
  createdBy?: string
  createdByName?: string
  createdAt: string
  updatedAt: string
}

export interface AWOLRecord {
  id: string
  empId: string
  employeeName: string
  awolDate: string
  reason?: string
  status: 'pending' | 'approved' | 'rejected'
  siteId: string | null
  siteCode?: string
  reportedBy?: string
  reportedByName?: string
  reviewedBy?: string
  reviewedByName?: string
  reviewedAt?: string
  createdAt: string
  updatedAt: string
}

export interface FormRequest {
  id: string
  empId: string
  email: string
  formType?: string
  status: 'submitted' | 'processing' | 'completed' | 'rejected'
  siteId: string | null
  siteCode?: string
  submittedBy?: string
  submittedByName?: string
  processedBy?: string
  processedByName?: string
  processedAt?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface JobData {
  id: string
  empId: string
  jobCode?: string
  jobTitle?: string
  salaryGrade?: string
  employmentType?: 'regular' | 'contractual' | 'probationary' | 'part_time'
  siteId: string | null
  siteCode?: string
  effectiveDate?: string
  createdAt: string
}

export interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  meta: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  error?: {
    code: string
    message: string
    details?: Array<{ field: string; message: string }>
  }
}

export type TableType = 'hr' | 'awol' | 'forms'

export interface TableConfig {
  key: TableType
  label: string
  icon: React.ComponentType<{ className?: string }>
}