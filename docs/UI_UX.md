# UI/UX Specification - HR Document Monitoring System

## Design System

### Colors
```css
/* Primary */
--color-primary: #2563eb;        /* Blue 600 */
--color-primary-hover: #1d4ed8;  /* Blue 700 */
--color-primary-light: #dbeafe;  /* Blue 50 */

/* Secondary */
--color-secondary: #64748b;      /* Slate 500 */
--color-secondary-hover: #475569; /* Slate 600 */

/* Semantic */
--color-success: #059669;        /* Emerald 600 */
--color-warning: #d97706;        /* Amber 600 */
--color-error: #dc2626;          /* Red 600 */
--color-info: #0891b2;           /* Cyan 600 */

/* Neutral */
--color-bg: #f8fafc;             /* Slate 50 */
--color-surface: #ffffff;        /* White */
--color-border: #e2e8f0;         /* Slate 200 */
--color-text: #1e293b;           /* Slate 800 */
--color-text-muted: #64748b;     /* Slate 500 */
```

### Typography
```css
--font-sans: 'Inter', system-ui, sans-serif;
--font-mono: 'JetBrains Mono', monospace;

--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.25rem;    /* 20px */
--text-2xl: 1.5rem;    /* 24px */
--text-3xl: 1.875rem;  /* 30px */
```

### Spacing
```css
--space-1: 0.25rem;  /* 4px */
--space-2: 0.5rem;   /* 8px */
--space-3: 0.75rem;  /* 12px */
--space-4: 1rem;     /* 16px */
--space-5: 1.25rem;  /* 20px */
--space-6: 1.5rem;   /* 24px */
--space-8: 2rem;     /* 32px */
--space-10: 2.5rem;  /* 40px */
--space-12: 3rem;    /* 48px */
```

### Border Radius
```css
--radius-sm: 0.25rem;  /* 4px */
--radius-md: 0.375rem; /* 6px */
--radius-lg: 0.5rem;   /* 8px */
--radius-xl: 0.75rem;  /* 12px */
--radius-full: 9999px;
```

### Shadows
```css
--shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
--shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
--shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
--shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1);
```

---

## Layout Structure

### App Shell
```
┌─────────────────────────────────────────────────────────────┐
│ Header (64px)                                               │
├─────────────┬───────────────────────────────────────────────┤
│ Sidebar     │ Main Content                                  │
│ (260px)     │                                               │
│             │                                               │
│             │                                               │
│             │                                               │
├─────────────┴───────────────────────────────────────────────┤
│ Footer (optional)                                           │
└─────────────────────────────────────────────────────────────┘
```

### Breakpoints
```css
--bp-sm: 640px;   /* Mobile landscape */
--bp-md: 768px;   /* Tablet */
--bp-lg: 1024px;  /* Desktop */
--bp-xl: 1280px;  /* Large desktop */
--bp-2xl: 1536px; /* Extra large */
```

---

## Pages

### 1. Login Page (`/login`)

**Layout:** Centered card, max-width 400px

```
┌─────────────────────────────────────┐
│                                     │
│         [Company Logo]              │
│                                     │
│    ┌─────────────────────────┐      │
│    │   Sign in to your       │      │
│    │   account               │      │
│    ├─────────────────────────┤      │
│    │ Email    [____________] │      │
│    │ Password [____________] 👁    │      │
│    │                          │      │
│    │ [Forgot Password?]       │      │
│    │                          │      │
│    │ [      Sign In      ]    │      │
│    └─────────────────────────┘      │
│                                     │
└─────────────────────────────────────┘
```

**States:**
- Loading: Button disabled, spinner
- Error: Red border on inputs, toast message
- Success: Redirect to `/dashboard`

---

### 2. Forgot Password (`/forgot-password`)

Similar to login, single email field.

---

### 3. Reset Password (`/reset-password`)

Two fields: New Password, Confirm Password.

---

### 4. Dashboard (`/dashboard`)

**Layout:** Header + Stats Grid + Recent Activity + Quick Actions

```
┌─────────────────────────────────────────────────────────────┐
│ Header: "Dashboard" | User Avatar/Menu                      │
├─────────────────────────────────────────────────────────────┤
│ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐            │
│ │ HR      │ │ AWOL    │ │ Forms   │ │ Jobs    │            │
│ │ Records │ │ Records │ │ Pending │ │ Data    │            │
│ │   156   │ │   12    │ │   8     │ │  306    │            │
│ └─────────┘ └─────────┘ └─────────┘ └─────────┘            │
├─────────────────────────┬───────────────────────────────────┤
│ Recent Activity         │ Quick Actions                     │
│ ┌─────────────────────┐ │ ┌─────────────────────────────┐  │
│ │ • New HR record     │ │ │ [+ New Form Request]        │  │
│ │ • AWOL approved     │ │ │ [ View Masterlist ]         │  │
│ │ • Form submitted    │ │ │ [ Generate Report ]         │  │
│ └─────────────────────┘ │ └─────────────────────────────┘  │
└─────────────────────────┴───────────────────────────────────┘
```

---

### 5. Form Request (`/forms/request`)

**Layout:** Centered form card

```
┌─────────────────────────────────────┐
│ Header: "New Form Request"          │
├─────────────────────────────────────┤
│ Employee ID (Emp ID)                │
│ [________________________________]  │
│                                     │
│ Email                               │
│ [________________________________]  │
│                                     │
│ Form Type (optional)                │
│ [Select ▼]                          │
│                                     │
│ [Cancel]      [Submit Request]      │
└─────────────────────────────────────┘
```

---

### 6. Monitoring Website (`/monitoring`) - **Core Page**

**Layout:** Full-height app shell with sidebar navigation

```
┌─────────────────────────────────────────────────────────────────┐
│ Header: "Monitoring Website"                    [User Menu]     │
├──────────────────────────────┬──────────────────────────────────┤
│ Sidebar                      │ Main Content                      │
│ ┌────────────────────────┐   │                                   │
│ │ 📊 Monitoring          │   │  ┌──────────────────────────┐   │
│ │                        │   │  │ Table 1: HR Records      │   │
│ │ ▸ Table 1 (HR)    ●    │   │  │ ┌───┬──────┬────────┬┐  │   │
│ │   Table 2 (AWOL)       │   │  │ │ # │Emp ID│ Name   │⋮│  │   │
│ │   Table 3 (Forms)      │   │  │ ├──┼──────┼────────┼┤  │   │
│ │                        │   │  │ │ 1 │EMP001│John Doe│⋮│  │   │
│ │ 👤 User Menu           │   │  │ │ 2 │EMP002│Jane S. │⋮│  │   │
│ │    Profile             │   │  │ │ 3 │EMP003│Bob W.  │⋮│  │   │
│ │    Settings            │   │  │ │ 4 │EMP004│Alice K.│⋮│  │   │
│ │    Logout              │   │  │ └───┴──────┴────────┴┘  │   │
│ └────────────────────────┘   │  ├──────────────────────────┤   │
│                              │  │ ◀ 1 2 3 4 ▶  (10/156)    │   │
│                              │  └──────────────────────────┘   │
└──────────────────────────────┴──────────────────────────────────┘
```

#### Sidebar States
- **Collapsed:** Icons only (64px width)
- **Expanded:** Labels + icons (260px width)
- **Mobile:** Drawer overlay

#### Table Features
- **Columns:** Sortable (click header)
- **Search:** Global search + per-column filters
- **Row Actions:** View | Edit | Delete (icon buttons, role-based)
- **Selection:** Checkbox for bulk actions
- **Pagination:** Page numbers + prev/next + page size selector

#### Responsive Behavior
- **Desktop (>1024px):** Full sidebar + table
- **Tablet (768-1024px):** Collapsible sidebar
- **Mobile (<768px):** Drawer sidebar, horizontal scroll table

---

## Components

### Button Variants
```tsx
// Primary - Main actions
<Button variant="primary">Submit</Button>

// Secondary - Alternative actions
<Button variant="secondary">Cancel</Button>

// Outline - Less prominent
<Button variant="outline">View Details</Button>

// Ghost - Minimal
<Button variant="ghost">Forgot Password?</Button>

// Danger - Destructive
<Button variant="danger">Delete</Button>

// Sizes: sm, md, lg
```

### Input Fields
```tsx
<Input
  label="Email"
  placeholder="user@company.com"
  type="email"
  error="Invalid email format"
  required
/>
```

### Select/Dropdown
```tsx
<Select
  label="Form Type"
  options={[
    { value: 'leave', label: 'Leave Request' },
    { value: 'overtime', label: 'Overtime' },
  ]}
  placeholder="Select type"
/>
```

### Data Table
```tsx
<DataTable
  columns={[
    { key: 'empId', header: 'Emp ID', sortable: true },
    { key: 'employeeName', header: 'Name', sortable: true },
    { key: 'department', header: 'Department', sortable: true },
    { key: 'actions', header: '', render: ActionButtons },
  ]}
  data={records}
  pagination={{ page, pageSize, total, onPageChange }}
  sorting={{ column, direction, onSort }}
  filtering={{ filters, onFilterChange }}
  selection={{ selectedIds, onSelectionChange }}
  rowActions={['view', 'edit', 'delete']}
/>
```

### Pagination
```tsx
<Pagination
  currentPage={1}
  totalPages={10}
  pageSize={10}
  pageSizeOptions={[10, 25, 50, 100]}
  onPageChange={setPage}
  onPageSizeChange={setPageSize}
  showTotal={true}
  totalItems={156}
/>
```

### Sidebar Navigation
```tsx
<Sidebar
  items={[
    { key: 'table1', label: 'Table 1 (HR)', icon: Users, badge: 156 },
    { key: 'table2', label: 'Table 2 (AWOL)', icon: AlertTriangle, badge: 12 },
    { key: 'table3', label: 'Table 3 (Forms)', icon: FileText, badge: 8 },
  ]}
  activeKey="table1"
  onChange={setActiveTable}
  collapsible
/>
```

### Toast Notifications
```tsx
// Success
toast.success('Record created successfully')

// Error
toast.error('Failed to save record')

// Info
toast.info('Processing...')

// Warning
toast.warning('Pending approval')
```

---

## User Flows

### Login Flow
```
Login Page → [Valid Credentials] → Dashboard
           → [Invalid] → Error Toast
           → [Forgot Password] → Forgot Password Page
```

### Form Request Flow
```
Dashboard → [New Form Request] → Form Request Page
          → [Submit] → Success Toast → Dashboard
```

### Monitoring Flow
```
Dashboard/Sidebar → Monitoring Page → [Table Tab] → Table View
                                              → [Sort/Filter] → Updated View
                                              → [Page Change] → New Page
                                              → [Row Action] → Modal/Navigation
```

---

## Accessibility (WCAG 2.1 AA)

- Semantic HTML5 elements
- ARIA labels on interactive elements
- Focus indicators (visible outline)
- Color contrast ratios ≥ 4.5:1
- Keyboard navigation support
- Screen reader compatible
- Skip to main content link
- Form labels associated with inputs
- Error messages announced

---

## Loading States

### Page Level
- Skeleton loaders for tables/cards
- Spinner for navigation transitions

### Component Level
- Button: spinner + disabled
- Table: row skeletons
- Form: field-level validation feedback

---

## Empty States

### No Data
```
┌─────────────────────────────────────┐
│                                     │
│        📭 No records found         │
│                                     │
│   Get started by creating a new    │
│   [Table 1 Record]                  │
│                                     │
└─────────────────────────────────────┘
```

### No Search Results
```
┌─────────────────────────────────────┐
│                                     │
│        🔍 No matches for "query"   │
│                                     │
│   [Clear filters]                   │
│                                     │
└─────────────────────────────────────┘
```

---

## Error States

### Inline Form Errors
Red border + error message below field

### Toast Errors
Top-right, auto-dismiss (5s), actionable

### Page Errors
Full-page with retry button

---

## Animation & Transitions

```css
/* Fast transitions */
--transition-fast: 150ms ease;
--transition-normal: 250ms ease;
--transition-slow: 350ms ease;

/* Sidebar collapse */
.sidebar { transition: width var(--transition-normal); }

/* Table row hover */
.table-row { transition: background-color var(--transition-fast); }

/* Modal/Toast entrance */
@keyframes slideIn { from { opacity: 0; transform: translateY(-10px); } }
@keyframes fadeIn { from { opacity: 0; } }
```

---

## Icon Library
- **Lucide React** or **Heroicons**
- Consistent 20px size (16px for dense UI)
- Stroke width: 2px

---

## Responsive Table Strategy

| Breakpoint | Strategy |
|------------|----------|
| >1280px | Full columns |
| 1024-1280px | Hide less critical columns |
| 768-1024px | Horizontal scroll + sticky first column |
| <768px | Card view (stacked fields) |

---

## Dark Mode (Future)
```css
@media (prefers-color-scheme: dark) {
  :root {
    --color-bg: #0f172a;
    --color-surface: #1e293b;
    --color-border: #334155;
    --color-text: #f1f5f9;
    --color-text-muted: #94a3b8;
  }
}
```