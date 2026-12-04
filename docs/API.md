# API Specification - HR Document Monitoring System

## Base URL
- Development: `http://localhost:3001/api`
- Production: `https://api.company.com/api`

## Authentication
- **Type:** Bearer Token (JWT)
- **Header:** `Authorization: Bearer <access_token>`
- **Refresh:** HttpOnly cookie `refresh_token`

## Common Headers
```
Content-Type: application/json
Accept: application/json
```

## Error Codes
| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Request validation failed |
| `UNAUTHORIZED` | 401 | Invalid/expired token |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Resource conflict (duplicate) |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |

---

## Authentication Endpoints

### POST /auth/login
**Login user**

**Request:**
```json
{
  "email": "user@company.com",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@company.com",
      "fullName": "John Doe",
      "role": "hr_admin",
      "siteId": "uuid",
      "siteCode": "MAIN"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```
**Sets Cookie:** `refresh_token=<token>; HttpOnly; Secure; SameSite=Strict; Max-Age=604800`

---

### POST /auth/refresh
**Refresh access token**

**Request:** (cookie-based)
```
Cookie: refresh_token=<token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

### POST /auth/logout
**Logout user**

**Request:** (cookie-based)
```
Cookie: refresh_token=<token>
```

**Response (200):**
```json
{
  "success": true,
  "data": { "message": "Logged out successfully" }
}
```
**Clears Cookie:** `refresh_token=; Max-Age=0`

---

### POST /auth/forgot-password
**Request password reset**

**Request:**
```json
{
  "email": "user@company.com"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": { "message": "If email exists, reset link sent" }
}
```

---

### POST /auth/reset-password
**Reset password with token**

**Request:**
```json
{
  "token": "reset_token_from_email",
  "password": "NewSecurePass123!",
  "confirmPassword": "NewSecurePass123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": { "message": "Password reset successful" }
}
```

---

### GET /auth/me
**Get current user profile**

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@company.com",
    "fullName": "John Doe",
    "role": "hr_admin",
    "siteId": "uuid",
    "siteCode": "MAIN",
    "isActive": true,
    "emailVerified": true,
    "lastLogin": "2026-12-03T10:00:00Z",
    "createdAt": "2026-01-01T00:00:00Z"
  }
}
```

---

## User Management (Admin only)

### GET /users
**List users**

**Query Params:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| page | integer | 1 | Page number |
| limit | integer | 10 | Items per page (max 100) |
| search | string | | Search email, name |
| role | string | | Filter by role |
| siteId | uuid | | Filter by site |
| isActive | boolean | | Filter by status |
| sortBy | string | createdAt | Sort field |
| sortOrder | string | desc | asc/desc |

**Response (200):**
```json
{
  "success": true,
  "data": [...],
  "meta": { "page": 1, "limit": 10, "total": 50, "totalPages": 5 }
}
```

---

### POST /users
**Create user**

**Request:**
```json
{
  "email": "newuser@company.com",
  "password": "SecurePass123!",
  "fullName": "Jane Smith",
  "role": "hr_assistant",
  "siteId": "uuid"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": { "id": "uuid", "email": "...", "fullName": "...", "role": "...", "siteId": "..." }
}
```

---

### GET /users/:id
**Get user by ID**

---

### PATCH /users/:id
**Update user**

**Request:**
```json
{
  "fullName": "Jane Doe",
  "role": "hr_admin",
  "siteId": "uuid",
  "isActive": true
}
```

---

### DELETE /users/:id
**Deactivate user** (soft delete)

---

## Sites

### GET /sites
**List all sites**

**Response (200):**
```json
{
  "success": true,
  "data": [
    { "id": "uuid", "name": "Main Office", "code": "MAIN", "address": "..." }
  ]
}
```

---

### POST /sites
**Create site** (Admin)

**Request:**
```json
{
  "name": "New Branch",
  "code": "BRANCH2",
  "address": "789 New St"
}
```

---

## HR Records (Table 1)

### GET /hr-records
**List HR records**

**Query Params:** page, limit, search, siteId, status, department, sortBy, sortOrder

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "empId": "EMP001",
      "employeeName": "John Doe",
      "department": "IT",
      "position": "Developer",
      "siteId": "uuid",
      "siteCode": "MAIN",
      "status": "active",
      "hireDate": "2023-01-15",
      "createdBy": "uuid",
      "createdAt": "2026-01-01T00:00:00Z",
      "updatedAt": "2026-01-01T00:00:00Z"
    }
  ],
  "meta": { "page": 1, "limit": 10, "total": 100, "totalPages": 10 }
}
```

---

### POST /hr-records
**Create HR record** (HR Admin/Assistant)

**Request:**
```json
{
  "empId": "EMP002",
  "employeeName": "Jane Smith",
  "department": "HR",
  "position": "HR Specialist",
  "siteId": "uuid",
  "status": "active",
  "hireDate": "2024-01-15"
}
```

---

### GET /hr-records/:id
**Get HR record by ID**

---

### PATCH /hr-records/:id
**Update HR record**

---

### DELETE /hr-records/:id
**Delete HR record**

---

## AWOL Records (Table 2)

### GET /awol-records
**List AWOL records**

**Query Params:** page, limit, search, siteId, status, empId, dateFrom, dateTo, sortBy, sortOrder

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "empId": "EMP001",
      "employeeName": "John Doe",
      "awolDate": "2026-11-15",
      "reason": "Personal emergency",
      "status": "pending",
      "siteId": "uuid",
      "siteCode": "MAIN",
      "reportedBy": "uuid",
      "reportedByName": "HR Admin",
      "reviewedBy": null,
      "reviewedAt": null,
      "createdAt": "2026-11-15T08:00:00Z",
      "updatedAt": "2026-11-15T08:00:00Z"
    }
  ],
  "meta": { "page": 1, "limit": 10, "total": 25, "totalPages": 3 }
}
```

---

### POST /awol-records
**Create AWOL record** (HR Admin/Assistant)

**Request:**
```json
{
  "empId": "EMP001",
  "employeeName": "John Doe",
  "awolDate": "2026-11-20",
  "reason": "No show",
  "siteId": "uuid"
}
```

---

### GET /awol-records/:id
**Get AWOL record**

---

### PATCH /awol-records/:id
**Update AWOL record**

---

### PATCH /awol-records/:id/review
**Review AWOL record** (Approve/Reject)

**Request:**
```json
{
  "status": "approved",
  "notes": "Valid reason provided"
}
```

---

### DELETE /awol-records/:id
**Delete AWOL record**

---

## Form Requests (Table 3)

### GET /form-requests
**List form requests**

**Query Params:** page, limit, search, siteId, status, formType, empId, sortBy, sortOrder

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "empId": "EMP001",
      "email": "emp@company.com",
      "formType": "leave_request",
      "status": "submitted",
      "siteId": "uuid",
      "siteCode": "MAIN",
      "submittedBy": "uuid",
      "submittedByName": "John Doe",
      "processedBy": null,
      "processedAt": null,
      "notes": null,
      "createdAt": "2026-12-01T10:00:00Z",
      "updatedAt": "2026-12-01T10:00:00Z"
    }
  ],
  "meta": { "page": 1, "limit": 10, "total": 50, "totalPages": 5 }
}
```

---

### POST /form-requests
**Submit form request** (Employee, HR)

**Request:**
```json
{
  "empId": "EMP001",
  "email": "emp@company.com",
  "formType": "leave_request"
}
```

---

### GET /form-requests/:id
**Get form request**

---

### PATCH /form-requests/:id
**Update form request status** (HR)

**Request:**
```json
{
  "status": "processing",
  "notes": "Under review"
}
```

---

### DELETE /form-requests/:id
**Delete form request**

---

## Job Data (Additional Table)

### GET /job-data
**List job data**

**Query Params:** page, limit, search, siteId, empId, jobCode, employmentType, sortBy, sortOrder

---

### POST /job-data
**Create job data** (HR Admin)

**Request:**
```json
{
  "empId": "EMP001",
  "jobCode": "IT-DEV-01",
  "jobTitle": "Software Developer",
  "salaryGrade": "SG-15",
  "employmentType": "regular",
  "siteId": "uuid",
  "effectiveDate": "2024-01-01"
}
```

---

### GET /job-data/:id

---

### PATCH /job-data/:id

---

### DELETE /job-data/:id

---

## Pagination Meta Object
```json
{
  "page": 1,
  "limit": 10,
  "total": 100,
  "totalPages": 10
}
```

## Validation Error Details
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": [
      { "field": "email", "message": "Invalid email format" },
      { "field": "password", "message": "Password must be at least 8 characters" }
    ]
  }
}
```

## Rate Limiting Headers
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 99
X-RateLimit-Reset: 1701600000
```