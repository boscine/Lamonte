import { z } from 'zod';

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
  }),
});

export const registerSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number')
      .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
    fullName: z.string().min(2, 'Full name must be at least 2 characters').max(255),
    role: z.enum(['hr_admin', 'hr_assistant', 'branch_manager', 'employee']),
    siteId: z.string().uuid('Invalid site ID').optional(),
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email format'),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().min(1, 'Token is required'),
    password: z.string().min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number')
      .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
    confirmPassword: z.string(),
  }).refine(data => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  }),
});

export const updateUserSchema = z.object({
  body: z.object({
    fullName: z.string().min(2).max(255).optional(),
    role: z.enum(['hr_admin', 'hr_assistant', 'branch_manager', 'employee']).optional(),
    siteId: z.string().uuid().nullable().optional(),
    isActive: z.boolean().optional(),
  }),
  params: z.object({
    id: z.string().uuid('Invalid user ID'),
  }),
});

export const createSiteSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100),
    code: z.string().min(2).max(20).regex(/^[A-Z0-9_]+$/, 'Code must be uppercase alphanumeric'),
    address: z.string().optional(),
  }),
});

export const updateSiteSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).optional(),
    address: z.string().optional(),
  }),
  params: z.object({
    id: z.string().uuid('Invalid site ID'),
  }),
});

export const paginationSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
    search: z.string().optional(),
    sortBy: z.string().optional(),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  }),
});

export const hrRecordSchema = z.object({
  body: z.object({
    empId: z.string().min(1).max(50),
    employeeName: z.string().min(1).max(255),
    department: z.string().max(100).optional(),
    position: z.string().max(100).optional(),
    siteId: z.string().uuid('Invalid site ID'),
    status: z.enum(['active', 'inactive', 'terminated', 'on_leave']).default('active'),
    hireDate: z.string().date('Invalid date format').optional(),
  }),
});

export const hrRecordQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
    search: z.string().optional(),
    siteId: z.string().uuid().optional(),
    status: z.enum(['active', 'inactive', 'terminated', 'on_leave']).optional(),
    department: z.string().optional(),
    sortBy: z.string().default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  }),
});

export const awolRecordSchema = z.object({
  body: z.object({
    empId: z.string().min(1).max(50),
    employeeName: z.string().min(1).max(255),
    awolDate: z.string().date('Invalid date format'),
    reason: z.string().optional(),
    siteId: z.string().uuid('Invalid site ID'),
  }),
});

export const awolRecordQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
    search: z.string().optional(),
    siteId: z.string().uuid().optional(),
    status: z.enum(['pending', 'approved', 'rejected']).optional(),
    empId: z.string().optional(),
    dateFrom: z.string().date().optional(),
    dateTo: z.string().date().optional(),
    sortBy: z.string().default('awolDate'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  }),
});

export const awolReviewSchema = z.object({
  body: z.object({
    status: z.enum(['approved', 'rejected']),
    notes: z.string().optional(),
  }),
  params: z.object({
    id: z.string().uuid('Invalid AWOL record ID'),
  }),
});

export const formRequestSchema = z.object({
  body: z.object({
    empId: z.string().min(1).max(50),
    email: z.string().email('Invalid email format'),
    formType: z.string().max(100).optional(),
  }),
});

export const formRequestQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
    search: z.string().optional(),
    siteId: z.string().uuid().optional(),
    status: z.enum(['submitted', 'processing', 'completed', 'rejected']).optional(),
    formType: z.string().optional(),
    empId: z.string().optional(),
    sortBy: z.string().default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  }),
});

export const updateFormRequestSchema = z.object({
  body: z.object({
    status: z.enum(['submitted', 'processing', 'completed', 'rejected']).optional(),
    notes: z.string().optional(),
  }),
  params: z.object({
    id: z.string().uuid('Invalid form request ID'),
  }),
});

export const jobDataSchema = z.object({
  body: z.object({
    empId: z.string().min(1).max(50),
    jobCode: z.string().max(50).optional(),
    jobTitle: z.string().max(255).optional(),
    salaryGrade: z.string().max(20).optional(),
    employmentType: z.enum(['regular', 'contractual', 'probationary', 'part_time']).optional(),
    siteId: z.string().uuid('Invalid site ID'),
    effectiveDate: z.string().date('Invalid date format').optional(),
  }),
});

export const jobDataQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
    search: z.string().optional(),
    siteId: z.string().uuid().optional(),
    empId: z.string().optional(),
    jobCode: z.string().optional(),
    employmentType: z.enum(['regular', 'contractual', 'probationary', 'part_time']).optional(),
    sortBy: z.string().default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  }),
});

export const idParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid ID'),
  }),
});