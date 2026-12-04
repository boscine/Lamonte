import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '@/stores/authStore'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().accessToken
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

let isRefreshing = false
let failedQueue: Array<{
  resolve: (token: string) => void
  reject: (error: Error) => void
}> = []

const processQueue = (error: Error | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token!)
    }
  })
  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean }
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then((token) => {
          originalRequest.headers!.Authorization = `Bearer ${token}`
          return api(originalRequest)
        }).catch((err) => Promise.reject(err))
      }
      
      originalRequest._retry = true
      isRefreshing = true
      
      try {
        const { data } = await api.post('/auth/refresh')
        const { accessToken } = data.data
        
        useAuthStore.getState().setTokens(accessToken)
        processQueue(null, accessToken)
        
        originalRequest.headers!.Authorization = `Bearer ${accessToken}`
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError as Error)
        useAuthStore.getState().clearAuth()
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }
    
    return Promise.reject(error)
  }
)

export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  
  register: (data: {
    email: string
    password: string
    fullName: string
    role: string
    siteId?: string
  }) => api.post('/auth/register', data),
  
  logout: () => api.post('/auth/logout'),
  
  refresh: () => api.post('/auth/refresh'),
  
  me: () => api.get('/auth/me'),
  
  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),
  
  resetPassword: (token: string, password: string, confirmPassword: string) =>
    api.post('/auth/reset-password', { token, password, confirmPassword }),
}

export const usersApi = {
  list: (params?: Record<string, any>) =>
    api.get('/users', { params }),
  
  create: (data: any) =>
    api.post('/users', data),
  
  get: (id: string) =>
    api.get(`/users/${id}`),
  
  update: (id: string, data: any) =>
    api.patch(`/users/${id}`, data),
  
  delete: (id: string) =>
    api.delete(`/users/${id}`),
}

export const sitesApi = {
  list: () => api.get('/sites'),
  create: (data: any) => api.post('/sites', data),
  get: (id: string) => api.get(`/sites/${id}`),
  update: (id: string, data: any) => api.patch(`/sites/${id}`, data),
}

export const hrRecordsApi = {
  list: (params?: Record<string, any>) =>
    api.get('/hr-records', { params }),
  
  create: (data: any) =>
    api.post('/hr-records', data),
  
  get: (id: string) =>
    api.get(`/hr-records/${id}`),
  
  update: (id: string, data: any) =>
    api.patch(`/hr-records/${id}`, data),
  
  delete: (id: string) =>
    api.delete(`/hr-records/${id}`),
}

export const awolRecordsApi = {
  list: (params?: Record<string, any>) =>
    api.get('/awol-records', { params }),
  
  create: (data: any) =>
    api.post('/awol-records', data),
  
  get: (id: string) =>
    api.get(`/awol-records/${id}`),
  
  update: (id: string, data: any) =>
    api.patch(`/awol-records/${id}`, data),
  
  review: (id: string, data: { status: 'approved' | 'rejected'; notes?: string }) =>
    api.patch(`/awol-records/${id}/review`, data),
  
  delete: (id: string) =>
    api.delete(`/awol-records/${id}`),
}

export const formRequestsApi = {
  list: (params?: Record<string, any>) =>
    api.get('/form-requests', { params }),
  
  create: (data: any) =>
    api.post('/form-requests', data),
  
  get: (id: string) =>
    api.get(`/form-requests/${id}`),
  
  update: (id: string, data: any) =>
    api.patch(`/form-requests/${id}`, data),
  
  delete: (id: string) =>
    api.delete(`/form-requests/${id}`),
}

export const jobDataApi = {
  list: (params?: Record<string, any>) =>
    api.get('/job-data', { params }),
  
  create: (data: any) =>
    api.post('/job-data', data),
  
  get: (id: string) =>
    api.get(`/job-data/${id}`),
  
  update: (id: string, data: any) =>
    api.patch(`/job-data/${id}`, data),
  
  delete: (id: string) =>
    api.delete(`/job-data/${id}`),
}