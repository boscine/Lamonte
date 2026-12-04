# HR Document Monitoring & Management - Technical Specification

## 1. System Overview

**Product Name:** HR Document Monitoring System  
**Version:** 1.0.0  
**Scope:** 2 sites (Site A, Site B)  
**Architecture:** Client-server, REST API, SPA frontend

## 2. User Roles & Permissions

### Role Definitions

| Role | Code | Description |
|------|------|-------------|
| HR Admin | `hr_admin` | Full access to all modules |
| HR Assistant | `hr_assistant` | Forms, Masterlist, Employees, Employment records |
| Branch Manager | `branch_manager` | Site-scoped access (TBD) |
| Employee | `employee` | Form requests only |

### Permission Matrix

| Module | hr_admin | hr_assistant | branch_manager | employee |
|--------|----------|--------------|----------------|----------|
| Forms | CRUD | CRUD | R | Create |
| Masterlist | CRUD | CRUD | R | - |
| Employees | CRUD | CRUD | R | - |
| Employment Records | CRUD | CRUD | R | - |
| User Management | CRUD | - | - | - |
| Reports/Analytics | CRUD | R | R | - |

## 3. Authentication & Authorization

### Auth Flow
- **Login:** Email + Password → JWT (access + refresh tokens)
- **Token Storage:** HttpOnly secure cookies
- **Token Expiry:** Access 15min, Refresh 7 days
- **Password Reset:** Email with secure token (1hr expiry)
- **Session Management:** Refresh token rotation, revocation on logout

### Password Policy
- Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
- Bcrypt cost factor: 12

## 4. Pages & Components

### 4.1 Login Page (`/login`)
- Company logo (top center)
- Email input (validated)
- Password input (show/hide toggle)
- "Forgot Password" link → `/forgot-password`
- Submit button (loading state)
- Error toast for invalid credentials

### 4.2 Forgot Password (`/forgot-password`)
- Email input
- Submit → sends recovery email with reset link
- Success state: "Check your email"

### 4.3 Reset Password (`/reset-password?token=`)
- New password + confirm
- Token validation
- Success → redirect to login

### 4.4 Dashboard (`/dashboard`)
- Welcome header with user name/role
- Quick stats cards (counts per table)
- Recent activity feed
- Quick actions: "New Form Request", "View Masterlist"

### 4.5 Form Request (`/forms/request`)
- Employee ID (Emp ID) - required, alphanumeric
- Email - required, valid format
- Submit → creates Form record in Table 3
- Success toast + redirect to dashboard

### 4.6 Monitoring Website (`/monitoring`)
**Layout:**
- Header: "Monitoring Website"
- Left Sidebar: Table tabs (Table 1, 2, 3) - active state
- Main Content: Data table for selected table
- Footer: Pagination (1 2 3 4 →)

**Table Features:**
- Sortable columns
- Search/filter per column
- Row actions: View, Edit, Delete (role-dependent)
- Page size selector (10, 25, 50, 100)

## 5. Database Schema

### 5.1 Users Table
```sql
users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('hr_admin', 'hr_assistant', 'branch_manager', 'employee')),
  site_id UUID REFERENCES sites(id),
  is_active BOOLEAN DEFAULT true,
  email_verified BOOLEAN DEFAULT false,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
)
```

### 5.2 Sites Table
```sql
sites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  code VARCHAR(20) UNIQUE NOT NULL,
  address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
)
```

### 5.3 Table 1: HR Records (Para sa HR)
```sql
hr_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  emp_id VARCHAR(50) NOT NULL,
  employee_name VARCHAR(255) NOT NULL,
  department VARCHAR(100),
  position VARCHAR(100),
  site_id UUID REFERENCES sites(id),
  status VARCHAR(50) DEFAULT 'active',
  hire_date DATE,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
)
```

### 5.4 Table 2: AWOL Records (Para sa Employees - AWOL)
```sql
awol_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  emp_id VARCHAR(50) NOT NULL,
  employee_name VARCHAR(255) NOT NULL,
  awol_date DATE NOT NULL,
  reason TEXT,
  status VARCHAR(50) DEFAULT 'pending', -- pending, approved, rejected
  site_id UUID REFERENCES sites(id),
  reported_by UUID REFERENCES users(id),
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
)
```

### 5.5 Table 3: Form Requests (Para sa Form)
```sql
form_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  emp_id VARCHAR(50) NOT NULL,
  email VARCHAR(255) NOT NULL,
  form_type VARCHAR(100),
  status VARCHAR(50) DEFAULT 'submitted', -- submitted, processing, completed, rejected
  site_id UUID REFERENCES sites(id),
  submitted_by UUID REFERENCES users(id),
  processed_by UUID REFERENCES users(id),
  processed_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
)
```

### 5.6 Additional Data (306 data / Job data)
```sql
job_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  emp_id VARCHAR(50) NOT NULL,
  job_code VARCHAR(50),
  job_title VARCHAR(255),
  salary_grade VARCHAR(20),
  employment_type VARCHAR(50), -- regular, contractual, probationary
  site_id UUID REFERENCES sites(id),
  effective_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
)
```

### 5.7 Refresh Tokens
```sql
refresh_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
)
```

### 5.8 Password Reset Tokens
```sql
password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
)
```

## 6. API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Logout (revoke refresh token) |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset password with token |
| GET | `/api/auth/me` | Get current user |

### Users (Admin only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | List users (paginated, filterable) |
| POST | `/api/users` | Create user |
| GET | `/api/users/:id` | Get user |
| PATCH | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Deactivate user |

### Sites
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/sites` | List sites |
| POST | `/api/sites` | Create site (admin) |
| GET | `/api/sites/:id` | Get site |
| PATCH | `/api/sites/:id` | Update site |

### Table 1: HR Records
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/hr-records` | List (paginated, search, filter, sort) |
| POST | `/api/hr-records` | Create |
| GET | `/api/hr-records/:id` | Get one |
| PATCH | `/api/hr-records/:id` | Update |
| DELETE | `/api/hr-records/:id` | Delete |

### Table 2: AWOL Records
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/awol-records` | List |
| POST | `/api/awol-records` | Create |
| GET | `/api/awol-records/:id` | Get one |
| PATCH | `/api/awol-records/:id` | Update |
| PATCH | `/api/awol-records/:id/review` | Review (approve/reject) |
| DELETE | `/api/awol-records/:id` | Delete |

### Table 3: Form Requests
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/form-requests` | List |
| POST | `/api/form-requests` | Create (employee) |
| GET | `/api/form-requests/:id` | Get one |
| PATCH | `/api/form-requests/:id` | Update status (HR) |
| DELETE | `/api/form-requests/:id` | Delete |

### Job Data
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/job-data` | List |
| POST | `/api/job-data` | Create |
| GET | `/api/job-data/:id` | Get one |
| PATCH | `/api/job-data/:id` | Update |
| DELETE | `/api/job-data/:id` | Delete |

## 7. API Response Format

### Success
```json
{
  "success": true,
  "data": {},
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

### Error
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": []
  }
}
```

## 8. Frontend State Management

- **Auth Store:** User, tokens, permissions (Zustand/Redux)
- **UI Store:** Sidebar state, theme, toasts
- **Data Stores:** React Query / TanStack Query for server state

## 9. Validation Rules

### Form Request
- `emp_id`: Required, alphanumeric, max 50 chars
- `email`: Required, valid email format, max 255 chars

### HR Record
- `emp_id`: Required, unique per site
- `employee_name`: Required, max 255 chars
- `department`: Optional, max 100 chars
- `position`: Optional, max 100 chars

### AWOL Record
- `emp_id`: Required
- `employee_name`: Required
- `awol_date`: Required, valid date
- `reason`: Optional, text

## 10. Security Considerations

- Rate limiting: 100 req/min per IP
- CORS: Restricted to frontend origin
- Helmet.js for security headers
- Input sanitization on all endpoints
- SQL injection prevention via parameterized queries
- XSS prevention via output encoding
- Audit logging for sensitive operations

## 11. Deployment

- **Development:** Docker Compose (PostgreSQL, Backend, Frontend)
- **Staging:** Separate environment
- **Production:** Container orchestration (K8s/ECS) + managed PostgreSQL
- **CI/CD:** GitHub Actions → build, test, deploy

## 12. Future Enhancements

- File upload for documents
- Email notifications
- Advanced reporting/analytics
- Audit trail
- Multi-language support
- Mobile-responsive PWA