import { create } from 'zustand'

interface Toast {
  id: string
  type: 'success' | 'error' | 'info' | 'warning'
  title: string
  message?: string
}

interface ToastState {
  toasts: Toast[]
  success: (title: string, message?: string) => void
  error: (title: string, message?: string) => void
  info: (title: string, message?: string) => void
  warning: (title: string, message?: string) => void
  dismiss: (id: string) => void
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  
  success: (title, message) => set((state) => ({
    toasts: [...state.toasts, { id: Date.now().toString(), type: 'success', title, message }],
  })),
  
  error: (title, message) => set((state) => ({
    toasts: [...state.toasts, { id: Date.now().toString(), type: 'error', title, message }],
  })),
  
  info: (title, message) => set((state) => ({
    toasts: [...state.toasts, { id: Date.now().toString(), type: 'info', title, message }],
  })),
  
  warning: (title, message) => set((state) => ({
    toasts: [...state.toasts, { id: Date.now().toString(), type: 'warning', title, message }],
  })),
  
  dismiss: (id) => set((state) => ({
    toasts: state.toasts.filter((t) => t.id !== id),
  })),
}))