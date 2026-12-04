-- HR Document Monitoring Database Initialization
-- Run on first container startup

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- SITES TABLE
-- ============================================
CREATE TABLE sites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_sites_code ON sites(code);

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('hr_admin', 'hr_assistant', 'branch_manager', 'employee')),
    site_id UUID REFERENCES sites(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    last_login TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_site_id ON users(site_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_is_active ON users(is_active);

-- ============================================
-- HR RECORDS (Table 1: Para sa HR)
-- ============================================
CREATE TABLE hr_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    emp_id VARCHAR(50) NOT NULL,
    employee_name VARCHAR(255) NOT NULL,
    department VARCHAR(100),
    position VARCHAR(100),
    site_id UUID REFERENCES sites(id) ON DELETE SET NULL,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'terminated', 'on_leave')),
    hire_date DATE,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_hr_records_emp_id_site ON hr_records(emp_id, site_id);
CREATE INDEX idx_hr_records_site_id ON hr_records(site_id);
CREATE INDEX idx_hr_records_status ON hr_records(status);
CREATE INDEX idx_hr_records_employee_name ON hr_records(employee_name);
CREATE INDEX idx_hr_records_created_by ON hr_records(created_by);

-- ============================================
-- AWOL RECORDS (Table 2: Para sa Employees - AWOL)
-- ============================================
CREATE TABLE awol_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    emp_id VARCHAR(50) NOT NULL,
    employee_name VARCHAR(255) NOT NULL,
    awol_date DATE NOT NULL,
    reason TEXT,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    site_id UUID REFERENCES sites(id) ON DELETE SET NULL,
    reported_by UUID REFERENCES users(id) ON DELETE SET NULL,
    reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_awol_records_emp_id ON awol_records(emp_id);
CREATE INDEX idx_awol_records_site_id ON awol_records(site_id);
CREATE INDEX idx_awol_records_status ON awol_records(status);
CREATE INDEX idx_awol_records_awol_date ON awol_records(awol_date);
CREATE INDEX idx_awol_records_reported_by ON awol_records(reported_by);

-- ============================================
-- FORM REQUESTS (Table 3: Para sa Form)
-- ============================================
CREATE TABLE form_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    emp_id VARCHAR(50) NOT NULL,
    email VARCHAR(255) NOT NULL,
    form_type VARCHAR(100),
    status VARCHAR(50) DEFAULT 'submitted' CHECK (status IN ('submitted', 'processing', 'completed', 'rejected')),
    site_id UUID REFERENCES sites(id) ON DELETE SET NULL,
    submitted_by UUID REFERENCES users(id) ON DELETE SET NULL,
    processed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    processed_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_form_requests_emp_id ON form_requests(emp_id);
CREATE INDEX idx_form_requests_email ON form_requests(email);
CREATE INDEX idx_form_requests_site_id ON form_requests(site_id);
CREATE INDEX idx_form_requests_status ON form_requests(status);
CREATE INDEX idx_form_requests_submitted_by ON form_requests(submitted_by);

-- ============================================
-- JOB DATA (Additional: 306 data / Job data)
-- ============================================
CREATE TABLE job_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    emp_id VARCHAR(50) NOT NULL,
    job_code VARCHAR(50),
    job_title VARCHAR(255),
    salary_grade VARCHAR(20),
    employment_type VARCHAR(50) CHECK (employment_type IN ('regular', 'contractual', 'probationary', 'part_time')),
    site_id UUID REFERENCES sites(id) ON DELETE SET NULL,
    effective_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_job_data_emp_id ON job_data(emp_id);
CREATE INDEX idx_job_data_site_id ON job_data(site_id);
CREATE INDEX idx_job_data_job_code ON job_data(job_code);

-- ============================================
-- REFRESH TOKENS
-- ============================================
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_token_hash ON refresh_tokens(token_hash);
CREATE INDEX idx_refresh_tokens_expires_at ON refresh_tokens(expires_at);

-- ============================================
-- PASSWORD RESET TOKENS
-- ============================================
CREATE TABLE password_reset_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_password_reset_tokens_user_id ON password_reset_tokens(user_id);
CREATE INDEX idx_password_reset_tokens_token_hash ON password_reset_tokens(token_hash);

-- ============================================
-- AUDIT LOGS (Future enhancement)
-- ============================================
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID,
    old_data JSONB,
    new_data JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- ============================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_hr_records_updated_at BEFORE UPDATE ON hr_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_awol_records_updated_at BEFORE UPDATE ON awol_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_form_requests_updated_at BEFORE UPDATE ON form_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- SEED DATA
-- ============================================
-- Sites
INSERT INTO sites (name, code, address) VALUES
('Main Office', 'MAIN', '123 Main St, City'),
('Branch Office', 'BRANCH', '456 Branch Ave, City')
ON CONFLICT (code) DO NOTHING;

-- Default HR Admin (password: Admin@123)
-- Hash generated with bcrypt cost 12
INSERT INTO users (email, password_hash, full_name, role, site_id, email_verified)
SELECT
    'hr.admin@company.com',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.S',
    'HR Administrator',
    'hr_admin',
    id,
    true
FROM sites WHERE code = 'MAIN'
ON CONFLICT (email) DO NOTHING;

-- Sample HR Records
INSERT INTO hr_records (emp_id, employee_name, department, position, site_id, status, hire_date, created_by)
SELECT
    'EMP001', 'John Doe', 'IT', 'Software Developer',
    id, 'active', '2023-01-15', u.id
FROM sites s, users u
WHERE s.code = 'MAIN' AND u.email = 'hr.admin@company.com'
ON CONFLICT (emp_id, site_id) DO NOTHING;

INSERT INTO hr_records (emp_id, employee_name, department, position, site_id, status, hire_date, created_by)
SELECT
    'EMP002', 'Jane Smith', 'HR', 'HR Specialist',
    id, 'active', '2023-03-20', u.id
FROM sites s, users u
WHERE s.code = 'MAIN' AND u.email = 'hr.admin@company.com'
ON CONFLICT (emp_id, site_id) DO NOTHING;

INSERT INTO hr_records (emp_id, employee_name, department, position, site_id, status, hire_date, created_by)
SELECT
    'EMP003', 'Bob Wilson', 'Finance', 'Accountant',
    id, 'active', '2022-11-01', u.id
FROM sites s, users u
WHERE s.code = 'MAIN' AND u.email = 'hr.admin@company.com'
ON CONFLICT (emp_id, site_id) DO NOTHING;

-- Sample AWOL Records
INSERT INTO awol_records (emp_id, employee_name, awol_date, reason, status, site_id, reported_by)
SELECT
    'EMP001', 'John Doe', '2026-11-15', 'Personal emergency', 'pending',
    id, u.id
FROM sites s, users u
WHERE s.code = 'MAIN' AND u.email = 'hr.admin@company.com'
ON CONFLICT DO NOTHING;

-- Sample Form Requests
INSERT INTO form_requests (emp_id, email, form_type, status, site_id, submitted_by)
SELECT
    'EMP001', 'john.doe@company.com', 'leave_request', 'submitted',
    id, u.id
FROM sites s, users u
WHERE s.code = 'MAIN' AND u.email = 'hr.admin@company.com'
ON CONFLICT DO NOTHING;

-- Sample Job Data
INSERT INTO job_data (emp_id, job_code, job_title, salary_grade, employment_type, site_id, effective_date)
SELECT
    'EMP001', 'IT-DEV-01', 'Software Developer', 'SG-15', 'regular',
    id, '2023-01-15'
FROM sites WHERE code = 'MAIN'
ON CONFLICT DO NOTHING;

INSERT INTO job_data (emp_id, job_code, job_title, salary_grade, employment_type, site_id, effective_date)
SELECT
    'EMP002', 'HR-SPEC-01', 'HR Specialist', 'SG-13', 'regular',
    id, '2023-03-20'
FROM sites WHERE code = 'MAIN'
ON CONFLICT DO NOTHING;

INSERT INTO job_data (emp_id, job_code, job_title, salary_grade, employment_type, site_id, effective_date)
SELECT
    'EMP003', 'FIN-ACC-01', 'Accountant', 'SG-14', 'regular',
    id, '2022-11-01'
FROM sites WHERE code = 'MAIN'
ON CONFLICT DO NOTHING;