import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search, MoreHorizontal, Users, AlertTriangle, FileText } from 'lucide-react'
import { hrRecordsApi, awolRecordsApi, formRequestsApi } from '@/services/api'
import { DataTable } from '@/components/ui/DataTable'
import { Pagination } from '@/components/ui/Pagination'
import { cn, formatDate, getStatusBadge, getStatusLabel } from '@/utils/helpers'
import { HRRecord, AWOLRecord, FormRequest } from '@/types'

type TableKey = 'hr' | 'awol' | 'forms'

const tableConfigs: Record<TableKey, { label: string; icon: React.ComponentType<{ className?: string }> }> = {
  hr: { label: 'Table 1 (HR)', icon: Users },
  awol: { label: 'Table 2 (AWOL)', icon: AlertTriangle },
  forms: { label: 'Table 3 (Forms)', icon: FileText },
}

type AnyRecord = HRRecord | AWOLRecord | FormRequest
type ColumnDef = {
  key: string
  header: string
  sortable?: boolean
  render?: (row: AnyRecord) => React.ReactNode
}

export function MonitoringPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [activeTable, setActiveTable] = useState<TableKey>('hr')
  const [globalSearch, setGlobalSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({ key: 'createdAt', direction: 'desc' })

  useEffect(() => {
    const table = searchParams.get('table') as TableKey
    if (table && tableConfigs[table]) {
      setActiveTable(table)
    }
  }, [searchParams])

  const handleTableChange = (table: TableKey) => {
    setActiveTable(table)
    setPage(1)
    setSearchParams({ table }, { replace: true })
  }

  const handleSearch = (value: string) => {
    setGlobalSearch(value)
    setPage(1)
  }

  const handleSort = (key: string) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }))
    setPage(1)
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
  }

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize)
    setPage(1)
  }

  const { data: hrData, isLoading: hrLoading } = useQuery({
    queryKey: ['hr-records', page, pageSize, globalSearch, sortConfig],
    queryFn: () => hrRecordsApi.list({
      page,
      limit: pageSize,
      search: globalSearch || undefined,
      sortBy: sortConfig.key,
      sortOrder: sortConfig.direction,
    }),
    enabled: activeTable === 'hr',
  })

  const { data: awolData, isLoading: awolLoading } = useQuery({
    queryKey: ['awol-records', page, pageSize, globalSearch, sortConfig],
    queryFn: () => awolRecordsApi.list({
      page,
      limit: pageSize,
      search: globalSearch || undefined,
      sortBy: sortConfig.key,
      sortOrder: sortConfig.direction,
    }),
    enabled: activeTable === 'awol',
  })

  const { data: formsData, isLoading: formsLoading } = useQuery({
    queryKey: ['form-requests', page, pageSize, globalSearch, sortConfig],
    queryFn: () => formRequestsApi.list({
      page,
      limit: pageSize,
      search: globalSearch || undefined,
      sortBy: sortConfig.key,
      sortOrder: sortConfig.direction,
    }),
    enabled: activeTable === 'forms',
  })

  const isLoading = activeTable === 'hr' ? hrLoading : activeTable === 'awol' ? awolLoading : formsLoading
  const data = activeTable === 'hr' ? hrData : activeTable === 'awol' ? awolData : formsData
  const total = data?.data?.meta?.total ?? 0
  const totalPages = data?.data?.meta?.totalPages ?? 0

  const hrColumns: ColumnDef[] = [
    { key: 'empId', header: 'Emp ID', sortable: true },
    { key: 'employeeName', header: 'Employee Name', sortable: true },
    { key: 'department', header: 'Department', sortable: true },
    { key: 'position', header: 'Position', sortable: true },
    { key: 'siteCode', header: 'Site', sortable: true },
    { key: 'status', header: 'Status', sortable: true, render: (row) => (
      <span className={cn('badge', getStatusBadge((row as HRRecord).status))}>{getStatusLabel((row as HRRecord).status)}</span>
    )},
    { key: 'hireDate', header: 'Hire Date', sortable: true, render: (row) => (row as HRRecord).hireDate ? formatDate((row as HRRecord).hireDate!) : '-' },
    { key: 'actions', header: '', render: () => <ActionMenu /> },
  ]

  const awolColumns: ColumnDef[] = [
    { key: 'empId', header: 'Emp ID', sortable: true },
    { key: 'employeeName', header: 'Employee Name', sortable: true },
    { key: 'awolDate', header: 'AWOL Date', sortable: true, render: (row) => formatDate((row as AWOLRecord).awolDate) },
    { key: 'reason', header: 'Reason', sortable: false },
    { key: 'siteCode', header: 'Site', sortable: true },
    { key: 'status', header: 'Status', sortable: true, render: (row) => (
      <span className={cn('badge', getStatusBadge((row as AWOLRecord).status))}>{getStatusLabel((row as AWOLRecord).status)}</span>
    )},
    { key: 'reportedByName', header: 'Reported By', sortable: true },
    { key: 'actions', header: '', render: () => <ActionMenu /> },
  ]

  const formsColumns: ColumnDef[] = [
    { key: 'empId', header: 'Emp ID', sortable: true },
    { key: 'email', header: 'Email', sortable: true },
    { key: 'formType', header: 'Form Type', sortable: true },
    { key: 'siteCode', header: 'Site', sortable: true },
    { key: 'status', header: 'Status', sortable: true, render: (row) => (
      <span className={cn('badge', getStatusBadge((row as FormRequest).status))}>{getStatusLabel((row as FormRequest).status)}</span>
    )},
    { key: 'submittedByName', header: 'Submitted By', sortable: true },
    { key: 'createdAt', header: 'Submitted', sortable: true, render: (row) => formatDate((row as FormRequest).createdAt) },
    { key: 'actions', header: '', render: () => <ActionMenu /> },
  ]

  const columns = activeTable === 'hr' ? hrColumns : activeTable === 'awol' ? awolColumns : formsColumns
  const rows = (data?.data?.data || []) as AnyRecord[]

  return (
    <div className="h-[calc(100vh-10rem)] flex flex-col">
      <div className="page-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
        <h1 className="page-title">Monitoring Website</h1>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search..."
              value={globalSearch}
              onChange={(e) => handleSearch(e.target.value)}
              className="input pl-10 w-64"
            />
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex flex-col lg:flex-row gap-4">
          <aside className="lg:w-48 flex-shrink-0">
            <nav className="space-y-1" aria-label="Table selection">
              {Object.entries(tableConfigs).map(([key, config]) => (
                <button
                  key={key}
                  onClick={() => handleTableChange(key as TableKey)}
                  className={cn(
                    'w-full sidebar-link text-left',
                    activeTable === key && 'sidebar-link-active'
                  )}
                >
                  <config.icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                  {config.label}
                </button>
              ))}
            </nav>
          </aside>

          <div className="flex-1 flex flex-col min-w-0">
            <div className="card flex-1 flex flex-col overflow-hidden">
              <div className="overflow-x-auto flex-1">
                <DataTable
                  columns={columns}
                  data={rows}
                  isLoading={isLoading}
                  sortConfig={sortConfig}
                  onSort={handleSort}
                />
              </div>
              
              {total > 0 && (
                <div className="card-footer flex items-center justify-between">
                  <p className="text-sm text-slate-500">
                    Showing {((page - 1) * pageSize) + 1} to {Math.min(page * pageSize, total)} of {total} entries
                  </p>
                  <Pagination
                    currentPage={page}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                    pageSize={pageSize}
                    onPageSizeChange={handlePageSizeChange}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ActionMenu() {
  return (
    <div className="relative inline-block">
      <button className="p-1.5 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-700">
        <MoreHorizontal className="h-4 w-4" />
      </button>
    </div>
  )
}