import { NavLink, useLocation } from 'react-router-dom'
import { Users, AlertTriangle, FileText, LayoutDashboard, PlusCircle, List, ChevronRight } from 'lucide-react'
import { useState, useEffect } from 'react'
import { cn } from '@/utils/helpers'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'New Form Request', href: '/forms/request', icon: PlusCircle },
  { name: 'Monitoring', href: '/monitoring', icon: List },
]

export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const location = useLocation()
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768

  useEffect(() => {
    if (isMobile) {
      setIsMobileOpen(false)
    }
  }, [location.pathname, isMobile])

  return (
    <>
      {!isMobile && (
        <button
          className="fixed top-20 left-4 z-40 p-2 rounded-lg bg-white border border-slate-200 shadow-sm hover:bg-slate-50 lg:hidden"
          onClick={() => setIsMobileOpen(true)}
          aria-label="Open menu"
        >
          <svg className="h-5 w-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      )}

      <aside
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-40 bg-white border-r border-slate-200 transition-all duration-200',
          isCollapsed ? 'w-16' : 'w-64',
          isMobile ? (isMobileOpen ? 'w-64 translate-x-0' : '-translate-x-full') : 'translate-x-0'
        )}
      >
        <div className="flex flex-col h-full">
          <div className={cn('flex items-center justify-between h-16 px-4 border-b border-slate-200', isCollapsed && 'justify-center')}>
            {!isCollapsed && (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-xl font-bold text-slate-900">HR Monitor</span>
              </div>
            )}
            {!isMobile && (
              <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
                aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                <ChevronRight className={cn('h-5 w-5 transition-transform', isCollapsed && 'rotate-180')} />
              </button>
            )}
          </div>

          <nav className="flex-1 p-4 space-y-1 overflow-y-auto" role="navigation" aria-label="Main navigation">
            {navigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) => cn(
                  'sidebar-link',
                  isActive && 'sidebar-link-active',
                  isCollapsed && 'justify-center px-2'
                )}
                title={isCollapsed ? item.name : undefined}
                onClick={() => isMobile && setIsMobileOpen(false)}
              >
                <item.icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                {!isCollapsed && <span>{item.name}</span>}
              </NavLink>
            ))}

            <div className="pt-4 mt-4 border-t border-slate-200" />
            
            <p className={cn('px-3 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wider', isCollapsed && 'hidden')}>
              Monitoring
            </p>
            
            <NavLink
              to="/monitoring"
              className={({ isActive }) => cn(
                'sidebar-link',
                isActive && 'sidebar-link-active',
                isCollapsed && 'justify-center px-2'
              )}
              title={isCollapsed ? 'Table 1 (HR)' : undefined}
              onClick={() => isMobile && setIsMobileOpen(false)}
            >
              <Users className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
              {!isCollapsed && <span>Table 1 (HR)</span>}
            </NavLink>
            
            <NavLink
              to="/monitoring?table=awol"
              className={({ isActive }) => cn(
                'sidebar-link',
                isActive && 'sidebar-link-active',
                isCollapsed && 'justify-center px-2'
              )}
              title={isCollapsed ? 'Table 2 (AWOL)' : undefined}
              onClick={() => isMobile && setIsMobileOpen(false)}
            >
              <AlertTriangle className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
              {!isCollapsed && <span>Table 2 (AWOL)</span>}
            </NavLink>
            
            <NavLink
              to="/monitoring?table=forms"
              className={({ isActive }) => cn(
                'sidebar-link',
                isActive && 'sidebar-link-active',
                isCollapsed && 'justify-center px-2'
              )}
              title={isCollapsed ? 'Table 3 (Forms)' : undefined}
              onClick={() => isMobile && setIsMobileOpen(false)}
            >
              <FileText className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
              {!isCollapsed && <span>Table 3 (Forms)</span>}
            </NavLink>
          </nav>

          <div className={cn('p-4 border-t border-slate-200', isCollapsed && 'hidden')}>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Quick Actions</p>
            <NavLink
              to="/forms/request"
              className="btn btn-primary w-full justify-center"
              onClick={() => isMobile && setIsMobileOpen(false)}
            >
              <PlusCircle className="h-4 w-4" />
              New Form Request
            </NavLink>
          </div>
        </div>
      </aside>

      {isMobile && isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  )
}