```mermaid
flowchart TD
    %% ===================== USER INTERACTION =====================
    User((User)) -->|Browser| Frontend[Frontend: React + Vite\nPort 3000]
    
    %% ===================== FRONTEND =====================
    subgraph FE[Frontend Application]
        direction TB
        
        Router[React Router\nProtected/Public Routes]
        
        AuthPages[Auth Pages\nLogin / Forgot Password / Reset Password]
        
        Layout[Layout Shell\nHeader + Sidebar]
        
        Dashboard[Dashboard\nStats Cards + Quick Actions]
        
        FormRequest[Form Request Page\nEmp ID + Email + Form Type]
        
        Monitoring[Monitoring Page\nTabs: Table 1/2/3\nDataTable + Pagination]
        
        Stores[Zustand Stores\nauthStore + toastStore]
        
        ApiClient[Axios API Client\nInterceptors: Auth + Refresh]
    end
    
    Router --> AuthPages
    Router --> Layout
    Layout --> Dashboard
    Layout --> FormRequest
    Layout --> Monitoring
    Layout --> Stores
    Layout --> ApiClient
    
    %% ===================== BACKEND =====================
    subgraph BE[Backend API: Express + TypeScript\nPort 3001]
        direction TB
        
        Express[Express App\nHelmet + CORS + Rate Limit]
        
        AuthMw[Auth Middleware\nJWT Verify + Role Check]
        
        AuthRoutes[/api/auth\nPOST login/register/refresh/logout\nPOST forgot/reset-password\nGET me]
        
        UserRoutes[/api/users\nCRUD (Admin only)]
        
        SiteRoutes[/api/sites\nCRUD (Admin only)]
        
        HrRoutes[/api/hr-records\nCRUD + List (paginated, search, sort)]
        
        AwolRoutes[/api/awol-records\nCRUD + Review (approve/reject)]
        
        FormRoutes[/api/form-requests\nCRUD + Status Update]
        
        JobRoutes[/api/job-data\nCRUD]
        
        Validation[Zod Validation Middleware]
        
        ErrorHandler[Global Error Handler]
    end
    
    Express --> AuthMw
    Express --> AuthRoutes
    Express --> UserRoutes
    Express --> SiteRoutes
    Express --> HrRoutes
    Express --> AwolRoutes
    Express --> FormRoutes
    Express --> JobRoutes
    Express --> Validation
    Express --> ErrorHandler
    
    AuthMw --> UserRoutes
    AuthMw --> SiteRoutes
    AuthMw --> HrRoutes
    AuthMw --> AwolRoutes
    AuthMw --> FormRoutes
    AuthMw --> JobRoutes
    
    %% ===================== DATABASE =====================
    subgraph DB[PostgreSQL Database\nPort 5432]
        direction TB
        
        UsersTbl[(users\nid, email, password_hash, role, site_id)]
        SitesTbl[(sites\nid, name, code, address)]
        HrTbl[(hr_records\nid, emp_id, employee_name, dept, position, site_id, status, hire_date)]
        AwolTbl[(awol_records\nid, emp_id, employee_name, awol_date, reason, status, site_id)]
        FormTbl[(form_requests\nid, emp_id, email, form_type, status, site_id)]
        JobTbl[(job_data\nid, emp_id, job_code, job_title, salary_grade, employment_type)]
        RefreshTbl[(refresh_tokens\nid, user_id, token_hash, expires_at)]
        ResetTbl[(password_reset_tokens\nid, user_id, token_hash, expires_at)]
        AuditTbl[(audit_logs\nid, user_id, action, entity_type, entity_id, old_data, new_data)]
    end
    
    %% ===================== DATA FLOW =====================
    
    %% Login Flow
    AuthPages -->|POST /api/auth/login| AuthRoutes
    AuthRoutes -->|SELECT users| UsersTbl
    AuthRoutes -->|INSERT refresh_tokens| RefreshTbl
    AuthRoutes -->|JWT + Cookie| AuthPages
    
    %% Authenticated Requests
    ApiClient -->|Bearer Token| AuthMw
    AuthMw -->|Valid?| UsersTbl
    
    %% Table 1: HR Records
    Monitoring -.->|GET /api/hr-records?page=1&limit=10| HrRoutes
    HrRoutes -->|SELECT hr_records + JOIN sites| HrTbl
    HrRoutes -->|Paginated JSON| Monitoring
    
    %% Table 2: AWOL Records
    Monitoring -.->|GET /api/awol-records| AwolRoutes
    AwolRoutes -->|SELECT awol_records| AwolTbl
    AwolRoutes -->|Paginated JSON| Monitoring
    
    %% Table 3: Form Requests
    Monitoring -.->|GET /api/form-requests| FormRoutes
    FormRoutes -->|SELECT form_requests| FormTbl
    FormRoutes -->|Paginated JSON| Monitoring
    
    %% Form Submission
    FormRequest -->|POST /api/form-requests| FormRoutes
    FormRoutes -->|INSERT form_requests| FormTbl
    FormRoutes -->|201 Created| FormRequest
    
    %% Token Refresh
    ApiClient -.->|POST /api/auth/refresh\nCookie: refresh_token| AuthRoutes
    AuthRoutes -->|SELECT refresh_tokens| RefreshTbl
    AuthRoutes -->|New JWT + Cookie| ApiClient
    
    %% Password Reset
    AuthPages -->|POST /api/auth/forgot-password| AuthRoutes
    AuthRoutes -->|INSERT password_reset_tokens| ResetTbl
    AuthRoutes -->|Email with token| AuthPages
    
    AuthPages -->|POST /api/auth/reset-password| AuthRoutes
    AuthRoutes -->|SELECT password_reset_tokens| ResetTbl
    AuthRoutes -->|UPDATE users.password_hash| UsersTbl
    AuthRoutes -->|DELETE refresh_tokens| RefreshTbl
    
    %% ===================== INFRASTRUCTURE =====================
    subgraph Infra[Infrastructure]
        Docker[Docker Compose\nDevelopment]
        ProdDocker[Docker Compose Prod\n+ Nginx Reverse Proxy]
        Nginx[Nginx\nSSL Termination\nAPI Proxy /api -> Backend\nStatic Files -> Frontend]
    end
    
    Docker -.-> Postgres
    Docker -.-> Backend
    Docker -.-> Frontend
    
    ProdDocker -.-> Postgres
    ProdDocker -.-> Backend
    ProdDocker -.-> Nginx
    Nginx --> Frontend
    Nginx --> Backend
    
    %% ===================== STYLING =====================
    classDef frontend fill:#61dafb,color:#000,stroke:#333,stroke-width:2px
    classDef backend fill:#68a063,color:#fff,stroke:#333,stroke-width:2px
    classDef database fill:#336791,color:#fff,stroke:#333,stroke-width:2px
    classDef infra fill:#2496ed,color:#fff,stroke:#333,stroke-width:2px
    classDef user fill:#ff6b6b,color:#fff,stroke:#333,stroke-width:2px
    
    class Frontend,Router,AuthPages,Layout,Dashboard,FormRequest,Monitoring,Stores,ApiClient frontend
    class Express,AuthMw,AuthRoutes,UserRoutes,SiteRoutes,HrRoutes,AwolRoutes,FormRoutes,JobRoutes,Validation,ErrorHandler backend
    class UsersTbl,SitesTbl,HrTbl,AwolTbl,FormTbl,JobTbl,RefreshTbl,ResetTbl,AuditTbl database
    class Docker,ProdDocker,Nginx infra
    class User user
```

---

## Architecture Overview

### **Request Flow**

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Browser   │────▶│  Frontend   │────▶│   Nginx     │────▶│  Backend    │
│  (React)    │     │  (Port 3000)│     │  (Port 80)  │     │ (Port 3001) │
└─────────────┘     └─────────────┘     └─────────────┘     └──────┬──────┘
                                                                     │
                                                         ┌───────────┴───────────┐
                                                         ▼                       ▼
                                                ┌─────────────┐         ┌─────────────┐
                                                │ PostgreSQL  │         │  Redis*     │
                                                │  (Port 5432)│         │  (Sessions) │
                                                └─────────────┘         └─────────────┘
```

### **Authentication Flow**

```
1. User submits credentials
       │
       ▼
2. POST /api/auth/login
       │
       ▼
3. Validate user + bcrypt compare
       │
       ▼
4. Generate JWT (15m) + Refresh Token (7d)
       │
       ├──────────────────┬──────────────────┐
       ▼                  ▼                  ▼
5a. Access Token    5b. Refresh Token   5c. Set HttpOnly
   in Response       in DB               Cookie
       │                  │                  │
       └──────────────────┴──────────────────┘
                      │
                      ▼
6. Subsequent requests: Bearer Token + Cookie
                      │
                      ▼
7. Middleware validates JWT → Checks DB for refresh token
```

### **Table Data Flow (Monitoring Page)**

```
User clicks Table Tab
       │
       ▼
React Query fetches /api/{table}?page=1&limit=10&search=&sortBy=createdAt
       │
       ▼
Auth Middleware validates JWT + Role
       │
       ▼
Route handler builds dynamic SQL with pagination
       │
       ▼
PostgreSQL executes with indexes
       │
       ▼
Returns { data: [], meta: { page, limit, total, totalPages } }
       │
       ▼
DataTable renders with sorting, pagination controls
```

### **Role-Based Access Matrix**

| Endpoint | hr_admin | hr_assistant | branch_manager | employee |
|----------|----------|--------------|----------------|----------|
| `/api/auth/*` | ✅ | ✅ | ✅ | ✅ |
| `/api/users` | ✅ | ❌ | ❌ | ❌ |
| `/api/sites` | ✅ | ❌ | ❌ | ❌ |
| `/api/hr-records` | ✅ CRUD | ✅ CRUD | ✅ R (site) | ❌ |
| `/api/awol-records` | ✅ CRUD | ✅ CRUD | ✅ R (site) | ❌ |
| `/api/form-requests` | ✅ CRUD | ✅ CRUD | ✅ R (site) | ✅ Create |
| `/api/job-data` | ✅ CRUD | ✅ CRUD | ✅ R (site) | ❌ |

---

*Redis optional for session scaling in production.