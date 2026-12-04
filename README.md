# HR Document Monitoring & Management System

Centralized HR Operations platform for 2 sites with role-based access control.

## Features

- **Authentication**: JWT-based auth with HttpOnly cookies, refresh token rotation
- **Role-Based Access**: HR Admin, HR Assistant, Branch Manager, Employee
- **Document Monitoring**: Three main tables (HR Records, AWOL Records, Form Requests)
- **Form Requests**: Employee self-service form submission
- **Responsive UI**: Mobile-first design with Tailwind CSS
- **Type Safety**: Full TypeScript across frontend and backend

## Tech Stack

- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL (via Supabase or local)
- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **State**: Zustand + TanStack Query
- **Validation**: Zod
- **Auth**: JWT + bcryptjs

## Project Structure

```
hr-document-monitoring/
├── docs/                 # Documentation
│   ├── SPEC.md          # Technical specification
│   ├── DATABASE.md      # Database schema
│   ├── API.md           # API contracts
│   └── UI_UX.md         # UI/UX specifications
├── backend/             # Backend application
│   ├── src/
│   │   ├── config/      # Configuration
│   │   ├── controllers/ # Route controllers
│   │   ├── middleware/  # Express middleware
│   │   ├── models/      # Database models
│   │   ├── routes/      # API routes
│   │   ├── services/    # Business logic
│   │   ├── utils/       # Utilities
│   │   ├── validations/ # Request validation schemas
│   │   └── index.ts     # Entry point
│   └── package.json
├── frontend/            # Frontend application
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── hooks/       # Custom hooks
│   │   ├── services/    # API services
│   │   ├── stores/      # State management
│   │   ├── types/       # TypeScript types
│   │   └── utils/       # Utilities
│   └── package.json
└── docker-compose.yml   # Local development stack
```

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+ (or Docker)
- pnpm (recommended) or npm

### Development with Docker

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Stop services
docker-compose down
```

### Manual Development

**Backend:**
```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials
npm install
npm run dev
```

**Frontend:**
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### Access Points

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001/api
- API Health: http://localhost:3001/api/health

### Demo Credentials

- Email: `hr.admin@company.com`
- Password: `Admin@123`

## Database Schema

See [DATABASE.md](docs/DATABASE.md) for full schema.

Main tables:
- `users` - Authentication & authorization
- `sites` - Site/branch management
- `hr_records` - Table 1: HR employee records
- `awol_records` - Table 2: AWOL tracking
- `form_requests` - Table 3: Form submissions
- `job_data` - Additional job/position data

## API Documentation

See [API.md](docs/API.md) for complete API contracts.

Key endpoints:
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/hr-records` - List HR records (paginated)
- `GET /api/awol-records` - List AWOL records
- `GET /api/form-requests` - List form requests
- `POST /api/form-requests` - Submit form request

## User Roles

| Role | Permissions |
|------|-------------|
| HR Admin | Full access to all modules |
| HR Assistant | Forms, Masterlist, Employees, Employment records |
| Branch Manager | Site-scoped access |
| Employee | Form requests only |

## Scripts

**Backend:**
- `npm run dev` - Start dev server with hot reload
- `npm run build` - Compile TypeScript
- `npm run start` - Run production build
- `npm run lint` - Run ESLint
- `npm run format` - Format with Prettier

**Frontend:**
- `npm run dev` - Start Vite dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run format` - Format with Prettier

## Environment Variables

### Backend (.env)

```env
DATABASE_URL=postgresql://user:pass@localhost:5432/hr_monitoring
NODE_ENV=development
PORT=3001
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
FRONTEND_URL=http://localhost:3000
COOKIE_SECRET=your-cookie-secret
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:3001/api
```

## Deployment

1. Build both applications:
   ```bash
   cd backend && npm run build
   cd ../frontend && npm run build
   ```

2. Use Docker for production:
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

3. Configure reverse proxy (nginx) for SSL termination

## License

MIT