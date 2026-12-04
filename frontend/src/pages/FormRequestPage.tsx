import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, CheckCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useToastStore } from '@/stores/toastStore'
import { formRequestsApi } from '@/services/api'
import { cn } from '@/utils/helpers'

const formRequestSchema = z.object({
  empId: z.string().min(1, 'Employee ID is required').max(50),
  email: z.string().email('Invalid email address'),
  formType: z.string().optional(),
})

type FormRequestForm = z.infer<typeof formRequestSchema>

export function FormRequestPage() {
  const [isLoading, setIsLoading] = useState(false)
  const { success: showSuccess, error: showError } = useToastStore()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormRequestForm>({
    resolver: zodResolver(formRequestSchema),
    defaultValues: { formType: '' },
  })

  const onSubmit = async (data: FormRequestForm) => {
    setIsLoading(true)
    try {
      await formRequestsApi.create(data)
      showSuccess('Form request submitted', 'Your request has been received and is being processed')
      reset()
      navigate('/dashboard')
    } catch (err: any) {
      showError('Submission failed', err.response?.data?.error?.message || 'Please try again')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="page-header">
        <h1 className="page-title">New Form Request</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-6" noValidate>
        <div className="card-body space-y-6">
          <div>
            <label htmlFor="empId" className="label">Employee ID (Emp ID) <span className="text-red-500">*</span></label>
            <input
              id="empId"
              type="text"
              {...register('empId')}
              className={cn('input', errors.empId && 'input-error')}
              placeholder="EMP001"
              disabled={isLoading}
            />
            {errors.empId && <p className="mt-1 text-sm text-red-600">{errors.empId.message}</p>}
          </div>

          <div>
            <label htmlFor="email" className="label">Email <span className="text-red-500">*</span></label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              {...register('email')}
              className={cn('input', errors.email && 'input-error')}
              placeholder="employee@company.com"
              disabled={isLoading}
            />
            {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="formType" className="label">Form Type (Optional)</label>
            <select
              id="formType"
              {...register('formType')}
              className={cn('input', errors.formType && 'input-error')}
              disabled={isLoading}
            >
              <option value="">Select form type</option>
              <option value="leave_request">Leave Request</option>
              <option value="overtime">Overtime Request</option>
              <option value="travel">Travel Authorization</option>
              <option value="expense">Expense Reimbursement</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <div className="card-footer flex justify-end gap-3">
          <button type="button" onClick={() => navigate(-1)} className="btn btn-secondary" disabled={isLoading}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4" />
                Submit Request
              </>
            )}
          </button>
        </div>
      </form>

      <div className="mt-6 text-center text-sm text-slate-500">
        <p>After submission, HR will review and process your request.</p>
      </div>
    </div>
  )
}