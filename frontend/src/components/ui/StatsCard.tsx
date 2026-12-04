import { Link } from 'react-router-dom'
import { cn } from '@/utils/helpers'

interface StatsCardProps {
  label: string
  value: string | number
  icon: React.ComponentType<{ className?: string }>
  color: 'primary' | 'success' | 'warning' | 'info' | 'error'
  href?: string
}

const colorClasses = {
  primary: 'bg-primary-100 text-primary-600',
  success: 'bg-emerald-100 text-emerald-600',
  warning: 'bg-amber-100 text-amber-600',
  info: 'bg-cyan-100 text-cyan-600',
  error: 'bg-red-100 text-red-600',
}

export function StatsCard({ label, value, icon: Icon, color, href }: StatsCardProps) {
  const content = (
    <div className="card stats-card">
      <div className="flex items-start justify-between">
        <div>
          <p className="stats-label">{label}</p>
          <p className="stats-value">{value}</p>
        </div>
        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', colorClasses[color])}>
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
      </div>
    </div>
  )

  if (href) {
    return (
      <Link to={href} className="block hover:shadow-md transition-shadow">
        {content}
      </Link>
    )
  }

  return content
}