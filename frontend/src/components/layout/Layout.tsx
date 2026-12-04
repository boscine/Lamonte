import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { cn } from '@/utils/helpers'

export function Layout() {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
  
  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className={cn('flex-1 transition-all duration-200', isMobile ? 'ml-0' : 'ml-64')}>
          <div className="p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}