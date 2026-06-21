# NIRMAAN - Technical Architecture Document

> **Project:** NIRMAAN - Multi-site Government Infrastructure Works Management System  
> **Version:** 1.0.0  
> **Stack:** React 19 + TypeScript + Vite + Express + PostgreSQL + Drizzle ORM

---

## 1. System Overview

NIRMAAN is a **full-stack, monolithic web application** that manages government infrastructure projects across multiple sites. It supports **role-based access** for Admin, Office Staff, Site Incharge, and Munshi (field workers), with distinct **desktop** and **mobile** interfaces.

```mermaid
graph TD
    User["User Browser"] --> Vite["Vite Dev Server / Express"]
    Vite --> React["React 19 SPA"]
    React --> Context["AppContext Global State"]
    Context --> LocalStorage["localStorage Persistence"]
    Express["Express.js API"] --> Drizzle["Drizzle ORM"]
    Drizzle --> PostgreSQL["PostgreSQL Database"]
    Express --> Static["Static File Serving production"]
```

---

## 2. Tech Stack Breakdown

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend Framework** | React 19 + TypeScript | UI rendering, component system |
| **Bundler / Dev Server** | Vite 6 | HMR, build, dev proxy |
| **Styling** | Tailwind CSS v4 | Utility-first responsive design |
| **Icons** | Lucide React | SVG icon components |
| **Animation** | Motion (Framer Motion) | Page transitions, micro-interactions |
| **Backend** | Express.js 4 | REST API, static file serving |
| **Database** | PostgreSQL + Drizzle ORM | Data persistence and migrations |
| **Runtime** | Node.js via tsx | TypeScript execution |
| **Build** | esbuild (server) + Vite (client) | Production bundling |
| **AI/ML** | @google/genai | Gemini API integration |
| **Environment** | dotenv | Configuration management |

---

## 3. Application Architecture

### 3.1 High-Level Data Flow

```mermaid
sequenceDiagram
    participant User
    participant React as React SPA
    participant Context as AppContext Store
    participant LS as localStorage
    participant API as Express API
    participant DB as PostgreSQL

    User->>React: Interacts with UI
    React->>Context: Dispatches action login/setView/addProject
    Context->>Context: Updates state
    Context->>LS: Persists state snapshot

    Note over Context,API: For DB operations:
    User->>React: Triggers data mutation
    React->>API: HTTP request GET/POST /api/*
    API->>DB: Drizzle query
    DB-->>API: Result set
    API-->>React: JSON response
    React->>Context: Updates local state
```

### 3.2 Frontend Architecture

```
src/
├── main.tsx                  # React entry point - mounts <App />
├── App.tsx                   # Root component with view router
├── index.css                 # Tailwind v4 imports + custom utilities
├── store.tsx                 # Global state (React Context + Provider)
├── types.ts                  # All TypeScript interfaces & enums
├── lib/utils.ts              # Utility functions (cn, formatINR)
├── db/
│   ├── db.ts                 # PostgreSQL pool + Drizzle instance
│   ├── schema.ts             # Drizzle table definitions
│   └── drizzle.config.ts     # Migration config
└── components/
    ├── Layout.tsx             # Desktop chrome (Sidebar + TopNav)
    ├── MobileLayout.tsx       # Mobile chrome (phone frame + bottom nav)
    ├── Sidebar.tsx            # Left navigation (role-aware)
    ├── TopNav.tsx             # Top bar with search, notifications
    ├── Login.tsx              # PIN login + OTP recovery flow
    ├── AdminDashboard.tsx     # HQ overview with KPI cards
    ├── ProjectView.tsx        # Project drilldown (expenses, advances, docs)
    ├── CreateProject.tsx      # New project creation form
    ├── UserManagement.tsx     # User CRUD, permissions, cash management
    ├── MobileHome.tsx         # Field worker home screen
    ├── MobileSettings.tsx     # Profile, PIN change, logout
    └── MunshiEntry.tsx        # Field data entry (5 tabs)
```

### 3.3 View Routing (Without React Router)

The application uses **custom state-based routing** via [`AppContext`](src/store.tsx:36). The [`currentView`](src/types.ts:97) field determines which component renders:

```mermaid
graph TD
    App["App.tsx"] --> CheckUser{"currentUser exists?"}
    CheckUser -->|No| Login["Login.tsx"]
    CheckUser -->|Yes| CheckRole{"Role is Munshi<br/>or Site Incharge?"}
    CheckRole -->|No| Desktop["Layout.tsx Desktop"]
    CheckRole -->|Yes| Mobile["MobileLayout.tsx"]

    Desktop --> MainContent["MainContent"]
    Mobile --> MainContent

    MainContent -->|dashboard| AdminDashboard
    MainContent -->|project| ProjectView
    MainContent -->|create_project| CreateProject
    MainContent -->|user_management| UserManagement
    MainContent -->|munshi_entry| MunshiEntry
    MainContent -->|mobile_home| MobileHome
    MainContent -->|mobile_settings| MobileSettings
```

---

## 4. State Management

### 4.1 AppContext (React Context + useReducer pattern)

Defined in [`store.tsx`](src/store.tsx:1), this is the **single source of truth** for all client-side state.

**State Shape** ([`AppState`](src/types.ts:92)):
```typescript
interface AppState {
  currentUser: User | null;       // Logged-in user
  currentRole: Role;              // Current active role
  currentView: AppView;           // Active screen
  selectedProjectId: string | null; // Active project
  entryTab?: 'material' | 'logistics' | 'labor' | 'machinery' | 'misc';
  projects: Project[];            // All projects
  users: User[];                  // All users
}
```

**Persistence**: State is serialized to `localStorage` under key `'thikedar_state'` via a `useEffect` hook.

**Key Functions** exposed via context:
- `login()` / `logout()` / `resetPin()` - Authentication
- `setView()` / `setRole()` - Navigation
- `addProject()` / `updateProject()` - Project CRUD
- `addUser()` / `updateUser()` / `toggleUserStatus()` / `deleteUser()` - User CRUD
- `setEntryTab()` - Field entry tab selection

### 4.2 Data Persistence Strategy

```mermaid
flowchart LR
    A[User Action] --> B[Context State Update]
    B --> C[localStorage Sync]
    B --> D[Express API Call]
    D --> E[(PostgreSQL)]
    
    C --> F[Instant UI update]
    E --> G[Persistent storage]
```

Currently, the system primarily uses **localStorage** for data persistence. The Express API and Drizzle ORM are configured but the database integration is secondary. The API endpoints serve as the foundation for future full DB integration.

---

## 5. Backend Architecture

### 5.1 Express Server

[`server.ts`](server.ts:1) runs a single Express server that:

1. Serves **REST API endpoints** at `/api/*`
2. Proxies the **React dev server** via Vite middleware (dev mode)
3. Serves **static build files** (production mode)

**API Endpoints:**

| Method | Route | Purpose | Status |
|--------|-------|---------|--------|
| GET | `/api/projects` | List all projects | Implemented |
| POST | `/api/projects` | Create new project | Implemented |
| GET | `/api/health` | Health check | Implemented |

### 5.2 Database Schema (Drizzle ORM)

Four PostgreSQL tables defined in [`schema.ts`](src/db/schema.ts:1):

```mermaid
erDiagram
    users {
        uuid id PK
        varchar name
        varchar role
        varchar email
        uuid project_id FK
        jsonb assigned_projects
        varchar phone
        varchar pin
        real petty_cash_balance
        varchar status
        timestamp created_at
    }
    
    projects {
        uuid id PK
        varchar name
        text location
        real budget
        jsonb documents
        jsonb labors
        varchar status
        timestamp created_at
    }
    
    attendance {
        uuid id PK
        uuid project_id FK
        varchar worker_name
        varchar role
        varchar status
        varchar check_in_time
        varchar date
        timestamp created_at
    }
    
    site_entries {
        uuid id PK
        uuid project_id FK
        varchar entry_type
        text data
        varchar submitted_by
        boolean is_locked
        timestamp created_at
    }
```

| Table | Purpose |
|-------|---------|
| `users` | Platform users with roles, PIN, assigned projects, petty cash |
| `projects` | Government infrastructure projects with documents and labors |
| `attendance` | Worker attendance records per project |
| `site_entries` | Consolidated field entries (Material, Labour, Machinery, Payment) |

---

## 6. Role-Based Access Control (RBAC)

```mermaid
graph TD
    subgraph Roles
        A[Admin]
        O[Office Staff]
        SI[Site Incharge]
        M[Munshi]
    end

    subgraph Access_Levels
        FW[Full Web + Mobile]
        WO[Web Only]
        MO[Mobile Only]
    end

    A --> FW
    O --> WO
    SI --> FW
    M --> MO

    subgraph UI_Views
        D[Dashboard]
        P[Project View]
        U[User Management]
        FE[Field Entry]
        MH[Mobile Home]
    end

    A --> D & P & U & FE & MH
    O --> D & P & FE
    SI --> D & P & FE & MH
    M --> FE & MH
```

| Role | Access | Permissions | Edit Lock |
|------|--------|-------------|-----------|
| **Admin** | Web + Mobile | Full access: manage users, projects, budgets | None (Permanent) |
| **Office Staff** | Web Only | Monitor multi-sites, cross-checking, edits | Audit logs |
| **Site Incharge** | Web + Mobile | Site progress, bill approvals, verification | 5-Day Edit Window |
| **Munshi** | Mobile Only | Field entry (attendance, daily material) | 24-Hour Edit Lock |

---

## 7. Key Features - Technical Flow

### 7.1 Login Flow
1. User enters phone + 4-digit PIN
2. [`login()`](src/store.tsx:57) searches `state.users` for matching credentials
3. If inactive account, returns error `'Your account is inactive...'`
4. On success, sets `currentUser` and routes to appropriate view (mobile vs desktop)
5. Forgot PIN → 3-step OTP recovery flow (mock OTP: `123456`)

### 7.2 Field Entry (MunshiEntry)
The most complex component at **920 lines**. Supports 5 entry types:

| Tab | Category | Key Data Captured |
|-----|----------|-------------------|
| **Material** | `material` | Item name, quantity/unit, rate, vendor, vehicle, received vs consumed |
| **Shifting** | `shifting` | Vehicle type, trips, rate/trip |
| **Labor** | `labor` | Worker list, present/absent toggle, advances |
| **Machinery** | `machinery` | Machine type, hours/days, rate, fuel allocation |
| **Petty Cash** | `misc` | Expense detail, amount, voice input |

Each save creates [`ExpenseEntry`](src/types.ts:31) items, updates project `expenseItems`, and recalculates expense breakdown via [`updateProject()`](src/store.tsx:163).

### 7.3 Expense Dials (ProjectView)
The [`ExpenseDial`](src/components/ProjectView.tsx:269) component renders a **circular progress SVG** showing what percentage of total expenses each category consumes. Clicking opens a modal with detailed line items.

### 7.4 Advance Tracking
- Admin/Office Staff can issue advances to field staff
- Advances update user's `pettyCashBalance`
- The `SiteAdvanceTracker` component shows each staff member's advance vs expenses balance

### 7.5 Document Vault
- Supports base64-encoded file uploads (max 5MB)
- Stored as `DocumentEntry[]` within each project object
- Viewable in-browser (images, PDFs via iframe)

---

## 8. Mobile vs Desktop Architecture

### Desktop UI (`Layout.tsx` + `Sidebar.tsx` + `TopNav.tsx`)
- Full-width layout with persistent sidebar navigation
- Used by Admin and Office Staff
- Sidebar shows project list, user management, field entry access

### Mobile UI (`MobileLayout.tsx`)
- Phone-form-factor container with rounded corners (max-width: 400px)
- Bottom tab navigation: Home, Entry (center FAB), Settings
- iOS-style status bar mock
- Geofence indicator for Munshi role
- Used by Munshi and Site Incharge roles

```mermaid
graph LR
    subgraph Desktop
        S[Sidebar 64px] --> C[Content Area]
        T[TopNav 64px] --> C
    end
    
    subgraph Mobile
        H[Header Amber] --> SC[Scrollable Content]
        B[Bottom Nav 72px] --> SC
    end
```

---

## 9. Dependencies & Build Pipeline

### Runtime Dependencies (18 packages)
| Package | Version | Purpose |
|---------|---------|---------|
| react + react-dom | ^19.0.1 | UI framework |
| express | ^4.21.2 | HTTP server |
| drizzle-orm | ^0.45.2 | Database ORM |
| pg | ^8.22.0 | PostgreSQL client |
| @google/genai | ^2.4.0 | Gemini AI integration |
| lucide-react | ^0.546.0 | Icon library |
| motion | ^12.23.24 | Animations |
| tailwindcss + @tailwindcss/vite | ^4.1.14 | CSS framework |
| vite + @vitejs/plugin-react | ^6.2.3 / ^5.0.4 | Bundler & React plugin |
| dotenv | ^17.2.3 | Environment variables |

### Build Commands
```bash
npm run dev      # Development: tsx server.ts (Vite HMR + Express)
npm run build    # Production: Vite build + esbuild server bundle
npm run start    # Production: node dist/server.cjs
npm run lint     # Type checking: tsc --noEmit
```

---

## 10. Configuration

### Environment Variables (from `.env.example`)
| Variable | Purpose |
|----------|---------|
| `GEMINI_API_KEY` | Google Gemini API key |
| `SQL_HOST` | PostgreSQL host |
| `SQL_USER` | Database user |
| `SQL_PASSWORD` | Database password |
| `SQL_DB_NAME` | Database name |

### Vite Config Highlights ([`vite.config.ts`](vite.config.ts:1))
- Path alias `@` → root directory
- Tailwind CSS v4 plugin
- HMR enabled by default (can be disabled via `DISABLE_HMR` env var)
- File watching can be disabled during agent edits

---

## 11. Known Architecture Patterns

| Pattern | Implementation |
|---------|---------------|
| State Management | React Context (no Redux/Zustand) |
| Routing | Custom view switching (no React Router) |
| Persistence | localStorage (primary), PostgreSQL (secondary) |
| Styling | Tailwind CSS utility classes (no CSS modules) |
| API | RESTful Express endpoints |
| Auth | PIN-based, no JWT/sessions |
| Mobile UI | CSS phone frame wrapper |
| Data Modeling | Client-side TypeScript interfaces + DB schema |

---

## 12. Current Limitations & Future Considerations

1. **Database Integration**: Currently client-side localStorage is the primary data store. The Drizzle ORM and API endpoints are set up but not fully utilized.
2. **Authentication**: PIN-based auth with no server-side session management or JWT tokens.
3. **Offline Support**: UI indicates offline mode but no actual Service Worker or IndexedDB caching is implemented.
4. **File Storage**: Documents stored as base64 in localStorage/project objects - not scalable for production.
5. **No React Router**: Custom view switching works but lacks URL-based navigation, deep linking, and browser back/forward support.
6. **Testing**: No test framework or test files present.
7. **API Surface**: Only 3 API endpoints exist; all CRUD operations are client-side.
8. **Security**: PINs stored in plaintext in localStorage, no encryption at rest.
