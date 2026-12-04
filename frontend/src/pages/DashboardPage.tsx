import { Users, AlertTriangle, FileText, Database, PlusCircle, Eye, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { hrRecordsApi, awolRecordsApi, formRequestsApi, jobDataApi } from '@/services/api'
import { formatNumber } from '@/utils/helpers'
import { StatsCard } from '@/components/ui/StatsCard'

export function DashboardPage() {
  const { data: hrCount } = useQuery({ queryKey: ['hr-count'], queryFn: () => hrRecordsApi.list({ limit: 1 }), select: (d) => d.data.meta?.total ?? 0 })
  const { data: awolCount } = useQuery({ queryKey: ['awol-count'], queryFn: () => awolRecordsApi.list({ limit: 1 }), select: (d) => d.data.meta?.total ?? 0 })
  const { data: formsCount } = useQuery({ queryKey: ['forms-count'], queryFn: () => formRequestsApi.list({ limit: 1 }), select: (d) => d.data.meta?.total ?? 0 })
  const { data: jobsCount } = useQuery({ queryKey: ['jobs-count'], queryFn: () => jobDataApi.list({ limit: 1 }), select: (d) => d.data.meta?.total ?? 0 })

  const stats = [
    { label: 'HR Records', value: hrCount || 0, icon: Users, color: 'primary', href: '/monitoring' },
    { label: 'AWOL Records', value: awolCount || 0, icon: AlertTriangle, color: 'warning', href: '/monitoring?table=awol' },
    { label: 'Form Requests', value: formsCount || 0, icon: FileText, color: 'info', href: '/forms/request' },
    { label: 'Job Data', value: jobsCount || 0, icon: Database, color: 'success', href: '/monitoring?table=forms' },
  ]

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <Link to="/forms/request" className="btn btn-primary">
          <PlusCircle className="h-4 w-4" />
          New Form Request
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <StatsCard
            key={stat.label}
            label={stat.label}
            value={formatNumber(stat.value)}
            icon={stat.icon}
            color={stat.color as any}
            href={stat.href}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Quick Actions</h2>
          </div>
          <div className="card-body space-y-3">
            <Link to="/forms/request" className="btn btn-outline w-full justify-start gap-3">
              <PlusCircle className="h-5 w-5 text-primary-600" />
              <span>Create New Form Request</span>
            </Link>
            <Link to="/monitoring" className="btn btn-outline w-full justify-start gap-3">
              <Eye className="h-5 w-5 text-slate-600" />
              <span>View Monitoring Tables</span>
            </Link>
            <Link to="/monitoring?table=awol" className="btn btn-outline w-full justify-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              <span>Review AWOL Records</span>
            </Link>
            <Link to="/monitoring?table=forms" className="btn btn-outline w-full justify-start gap-3">
              <FileText className="h-5 w-5 text-cyan-600" />
              <span>Process Form Requests</span>
            </Link>
          </div>
        </div>

        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">System Overview</h2>
          </div>
          <div className="card-body space-y-4">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-primary-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">System Status</p>
                  <p className="text-xs text-slate-500">All services operational</p>
                </div>
              </div>
              <span className="badge badge-success">Online</span>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-2xl font-bold text-slate-900">2</p>
                <p className="text-xs text-slate-500">Sites</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-2xl font-bold text-slate-900">4</p>
                <p className="text-xs text-slate-500">User Roles</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}