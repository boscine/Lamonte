import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authApi } from '@/services/api'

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

interface AuthState {
  user: User | null
  accessToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => Promise<void>
  refreshAccessToken: () => Promise<void>
  fetchMe: () => Promise<void>
  setTokens: (accessToken: string) => void
  clearAuth: () => void
}

interface RegisterData {
  email: string
  password: string
  fullName: string
  role: User['role']
  siteId?: string
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: true,

      login: async (email: string, password: string) => {
        const { data } = await authApi.login(email, password)
        set({
          user: data.user,
          accessToken: data.accessToken,
          isAuthenticated: true,
        })
      },

      register: async (data: RegisterData) => {
        const { data: response } = await authApi.register(data)
        set({
          user: response,
          isAuthenticated: false,
        })
      },

      logout: async () => {
        try {
          await authApi.logout()
        } finally {
          get().clearAuth()
        }
      },

      refreshAccessToken: async () => {
        try {
          const { data } = await authApi.refresh()
          set({ accessToken: data.accessToken })
        } catch {
          get().clearAuth()
          throw new Error('Session expired')
        }
      },

      fetchMe: async () => {
        try {
          const { data } = await authApi.me()
          set({ user: data, isAuthenticated: true, isLoading: false })
        } catch {
          set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false })
        }
      },

      setTokens: (accessToken: string) => {
        set({ accessToken, isAuthenticated: true })
      },

      clearAuth: () => {
        set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false })
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.isLoading = false
          if (state.isAuthenticated && state.accessToken) {
            state.fetchMe()
          }
        }
      },
    }
  )
)