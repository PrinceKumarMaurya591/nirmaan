# NIRMAAN - Functional Business Requirements Document (BRD)

> **Project:** NIRMAAN - Multi-site Government Infrastructure Works Management System  
> **Version:** 1.0.0  
> **Document Type:** Functional Requirements Specification  
> **Audience:** Business Stakeholders, Product Team, QA

---

## 1. Product Overview

### 1.1 Problem Statement
Government infrastructure projects (roads, buildings, water supply) across multiple sites suffer from:
- No real-time visibility into site-level expenses
- Manual, paper-based field data collection
- Delayed bill processing and fund tracking
- Lack of role-based access control for different stakeholders

### 1.2 Solution
NIRMAAN is a **digital project management system** that provides:
- **Real-time expense tracking** across multiple construction sites
- **Mobile-first field data entry** for Munshi and Site Incharge
- **Role-based dashboards** for Admin, Office Staff, and field workers
- **Petty cash and advance management** for field operations
- **Document vault** for storing tenders, BOQs, invoices

### 1.3 Target Users

| User Role | Description | Primary Device |
|-----------|-------------|----------------|
| **Admin** | System owner with full access | Desktop/Laptop |
| **Office Staff** | HQ monitoring and verification | Desktop/Laptop |
| **Site Incharge** | Site supervisor managing operations | Mobile + Desktop |
| **Munshi** | Field worker recording daily data | Mobile only |

---

## 2. Functional Modules

```mermaid
graph TD
    subgraph NIRMAAN_System
        Auth[Authentication & Security]
        Dash[Dashboard & Analytics]
        Proj[Project Management]
        UserMgmt[User & Role Management]
        Field[Field Data Entry]
        Finance[Finance & Advance Tracking]
        Docs[Document Vault]
        Mobile[Mobile Interface]
    end

    Auth --> Dash
    Auth --> Proj
    Auth --> UserMgmt
    Auth --> Field
    Auth --> Finance
    Auth --> Docs
    Auth --> Mobile
    
    Dash --> Proj
    Proj --> Field
    Proj --> Finance
    Proj --> Docs
    Field --> Finance
```

---

## 3. Detailed Functional Requirements

### 3.1 Authentication & Security (FR-001)

**FR-001.1**: Users shall log in using their **registered mobile number** and a **4-digit PIN**.

**FR-001.2**: The system shall support **PIN recovery** via a 3-step process:
1. Enter registered mobile number
2. Verify OTP (mock OTP: `123456` for demo)
3. Set new PIN

**FR-001.3**: The login screen shall display **demo credentials** for testing:
- Admin: `9999999999` / `1234`
- Site Incharge: `9876543210` / `1234`
- Munshi: `9876543213` / `1234`

**FR-001.4**: Inactive user accounts shall be **blocked from login** with a message: *"Your account is inactive. Please contact the administrator."*

**FR-001.5**: Users shall be able to **change their PIN** from the Settings screen by providing old PIN and new PIN.

**FR-001.6**: System shall automatically route users to the appropriate interface (Mobile or Desktop) based on their role after login.

---

### 3.2 Dashboard - HQ Overview (FR-002)

**FR-002.1**: The Admin/Office Staff dashboard shall display **4 KPI cards**:

| KPI | Description | Interaction |
|-----|-------------|-------------|
| **Active Sites** | Count of projects with status=Active | Click to filter project list |
| **Completed Projects** | Count of projects with status=Completed | Click to filter project list |
| **Gross Receipts** | Total `received` amount across all projects | Click to show receipts view |
| **Net Profit** | Total(Received) - Total(Expenses) across portfolio | Hover highlight |

**FR-002.2**: The dashboard shall display a **project master list** with columns:
- Project name (clickable → drilldown)
- Status badge (Active/Completed/Upcoming)
- Incharge name
- Work Order Value (BOQ)
- Total spends
- Total received
- "View Drilldown" action button

**FR-002.3**: The dashboard shall provide a **"New Project"** button that navigates to the Create Project form.

**FR-002.4**: In **Receipts filter mode**, the dashboard shall show:
- Project name with department and scheme
- Total receipts amount per project
- Individual receipt history with date, amount, note

**FR-002.5**: The dashboard filter shall toggle between: All, Active, Completed, Receipts.

---

### 3.3 Project Management (FR-003)

#### 3.3.1 Create Project (FR-003.1)

**FR-003.1.1**: User shall be able to create a new project with the following fields:

| Field | Type | Required | Example |
|-------|------|----------|---------|
| Project/Work Name | Text | Yes | LUCKNOW ROAD WORK |
| Department | Text | Yes | PWD, Jal Nigam |
| Scheme (Yojana) | Text | Yes | Road Expansion |
| Location/Drop Point | Text | Yes | Lucknow South Sector |
| Work Order Value (BOQ) ₹ | Number | Yes | 8000000 |
| Assign Site Incharge | Text | No | Rajesh Kumar |

**FR-003.1.2**: User shall be able to **upload initial project documents** (Tender PDF, BOQ Excel) during project creation, max 5MB per file.

**FR-003.1.3**: On submission, the project shall be created with:
- Status: `Active`
- Received amount: ₹0
- All expense categories: ₹0
- Auto-generated unique project ID

#### 3.3.2 Project View / Drilldown (FR-003.2)

**FR-003.2.1**: The Project Detail view shall display:
- **Header Panel**: Project name, department, scheme, location, incharge, work order value, amount received from department
- **"Add Field Entry"** button linking to Munshi Entry
- **Expense Dial Cards** (5 categories - see 3.3.3)
- **Site Expense & Advance Tracking** table
- **Payment Received** form (for Admin/Office Staff)
- **Project Status Toggle** (Mark as Completed / Revert to Active)
- **Project Profit** summary (Received - Total Expenses)
- **Digital Vault** (Document list with upload)

**FR-003.2.2**: The system shall track **running balance**: `Department Received - Total Site Expenses = Current Project Profit`.

#### 3.3.3 Expense Dial Cards (FR-003.3)

Five visual dials showing expense distribution as circular progress indicators:

| Category | Color | Icon | Action |
|----------|-------|------|--------|
| Material Cost | Amber | Box | View Bills |
| Shifting Cost | Orange | Truck | Trip Logs |
| Labor Wages | Blue | Users | Attendance |
| Machinery & Fuel | Purple | Settings2 | Log Book |
| Misc / Petty Cash | Emerald | Receipt | Cash Ledgers |

Clicking any dial opens a **modal with detailed line items table** showing: Date, Item, Vendor, Vehicle No, Submitted By, Quantity, Rate, Amount, Bill attachment status.

#### 3.3.4 Payment Received (FR-003.4)

**FR-003.4.1**: Admin/Office Staff shall be able to **record department payments** (bhugtaan) with:
- Amount (₹)
- Date
- Note / Reference / Cheque No.

**FR-003.4.2**: Payment history shall be displayed chronologically with running totals.

#### 3.3.5 Project Status (FR-003.5)

**FR-003.5.1**: Admin/Office Staff shall be able to **toggle project status** between `Active` and `Completed`.
**FR-003.5.2**: Completed projects shall be filtered out from the active sites list but remain accessible.

---

### 3.4 User & Role Management (FR-004)

**FR-004.1**: Only **Admin** users can access User Management.

**FR-004.2**: User shall be able to **onboard new users** with these fields:

| Field | Type | Options |
|-------|------|---------|
| Full Name | Text | - |
| Mobile Number | Tel (10-digit) | - |
| Login PIN | Text (4-digit) | - |
| System Role | Select | Admin, Office Staff, Site Incharge, Munshi |
| Assign Project | Select | List of active projects (for field roles only) |

**FR-004.3**: The system shall display a **User Directory** listing all users with:
- Name and phone number
- Role badge
- Petty cash balance (for field roles)
- Project assignment count
- Status (Active/Inactive)
- Actions: Activate/Deactivate, Delete

**FR-004.4**: User shall be able to **assign/update project assignments** for field staff via a multi-select modal.

**FR-004.5**: User shall be able to **issue petty cash** to field staff via a modal:
- Positive value = add cash
- Negative value = withdraw cash

**FR-004.6**: User shall be able to **view petty cash ledger** for each field staff member, showing:
- Advance history (received from office)
- Expense history (spent on site)
- Current balance

**FR-004.7**: **Permission Matrix** reference card shall display:

| Role | Access | Permissions | Edit Lock |
|------|--------|-------------|-----------|
| Admin | Web + Mobile | Full Access. Manage users, projects, budgets. | No restrictions |
| Office Staff | Web Only | Monitor multi-sites, cross-checking, edits | Audit logs |
| Site Incharge | Web + Mobile | Site progress, bill approvals, verification | 5-Day Edit Window |
| Munshi | Mobile Only | Field entry (attendance, daily material) | 24-Hour Edit Lock |

**FR-004.8**: The system shall **prevent deletion of the System Admin** account (`u-admin`).

---

### 3.5 Field Data Entry - Munshi Module (FR-005)

**FR-005.1**: This module shall be accessible to **Munshi** (mobile only) and **Admin/Office Staff** (web fallback).

**FR-005.2**: The module shall provide **5 data entry tabs**:

#### Tab 1: Material (FR-005.2.1)
- **Entry Type**: Received (Chalaan) or Consumed (Site View)
- **Material Type**: Dropdown with common items (Cement, Sand, Aggregate, Bricks, TMT Rebar, etc.) + Custom entry
- **Description**: Thickness, grade details
- **Quantity**: Numeric + Unit selector (Bags, CuFt, Cubic M, Tons, Kg, Numbers, Trips)
- **Rate** (for received): ₹ per unit
- **Vendor** (for received): Shop/vendor name
- **Vehicle Number** (for received)
- **Bill Scan**: Camera button for invoice capture

#### Tab 2: Shifting / Logistics (FR-005.2.2)
- **Vehicle Type**: Tractor Trolley, DCM Mini Truck, Loader Auto
- **Material Shifted**: Text description
- **Rate per Trip**: ₹ amount
- **Total Trips Done**: Number
- **Auto-calculated total**: Rate × Trips

#### Tab 3: Labor / Attendance (FR-005.2.3)
- **Add New Labor**: Name, Type (Mason, Helper, Carpenter, Bar Bender, Painter, Other), Daily Rate
- **Attendance marking**: P (Present) / A (Absent) toggle per worker
- **Advance input**: ₹ amount per worker
- **Auto-calculated wages**: Present workers × daily rate

#### Tab 4: Machinery (FR-005.2.4)
- **Machine Name**: JCB, Roller, Tandem Roller, Concrete Mixture, etc. + Custom
- **Charge Type**: Per Hour / Per Day
- **Rate**: ₹/Hr or ₹/Day
- **Work Done**: Hours or Days
- **Auto-calculated amount**: Rate × Hours/Days
- **Fuel Allocation**: Pump slip amount (₹) and liters filled

#### Tab 5: Petty Cash / Misc (FR-005.2.5)
- **Expense Detail**: Textarea with voice input button
- **Amount Paid**: ₹ amount
- **Auto-deduction** from user's petty cash balance

**FR-005.3**: Each save shall:
- Create expense entry linked to selected project
- Recalculate category totals in project expense breakdown
- Deduct advances/petties from user's cash balance (where applicable)

**FR-005.4**: The module shall display a **"View History"** button showing user's recent entries.

**FR-005.5**: A **project selector** dropdown shall appear for users with multiple project assignments.

**FR-005.6**: **Edit lock notifications** shall be shown:
- Munshi: *"24-Hour Entry Policy - Data entered here is locked for editing after 24 hours."*
- Site Incharge: *"5-Day Entry Policy - Data entered here is locked for editing after 5 days."*

---

### 3.6 Advance & Expense Tracking (FR-006)

**FR-006.1**: The **Site Advance Tracker** (in Project View) shall display a table showing:

| Column | Description |
|--------|-------------|
| Staff Name | Site Incharge or Munshi assigned to project |
| Total Advance Given | Sum of all advances issued |
| Site Expenses Made | Total expenses submitted by this staff |
| Site Balance | Advance - Expenses (Surplus/Deficit) |

**FR-006.2**: Admin/Office Staff shall be able to **issue advance payments** to field staff:
- Select staff member (only those assigned to this project)
- Enter amount
- Add note/purpose
- On save: updates project advance history + user's petty cash balance

**FR-006.3**: The system shall show **warning** if no staff are assigned to the project when attempting to issue advances.

---

### 3.7 Document Vault (FR-007)

**FR-007.1**: Each project shall have a **Digital Vault** for storing documents.

**FR-007.2**: Supported document types: Images and PDFs (max 5MB per file).

**FR-007.3**: Admin/Office Staff can:
- **Upload** documents via file picker
- **View** documents in-browser (image preview, PDF iframe)
- **Delete** documents

**FR-007.4**: Documents are base64-encoded and stored within the project data.

---

### 3.8 Mobile Interface (FR-008)

**FR-008.1**: The mobile interface shall render inside a **phone-form-factor container** with:
- iOS-style status bar mock
- Amber-colored header with user name and initial avatar
- Scrollable content area
- Bottom navigation bar (Home, Entry FAB, Settings)

**FR-008.2**: **Mobile Home** screen shall display:
- **Assigned Site** card with project name and location
- **Offline Mode** indicator banner (mock)
- **Project Expense Summary** (if Site Incharge): Total booked, category-wise breakdown
- **Quick Actions** grid: Attendance, Material, Shifting, Misc Exp (tap → opens Munshi Entry with pre-selected tab)
- **Recent Logs**: User's last 5 entries with sync status

**FR-008.3**: **Geofence indicator** for Munshi: *"Site Lock Active (1 KM radius)"*

**FR-008.4**: **Mobile Settings** shall provide:
- User profile card (name, role, phone)
- Account security info
- **Change PIN** option
- **Logout** button

---

### 3.9 Sidebar Navigation (FR-009)

**FR-009.1**: The Desktop sidebar shall display:
- **NIRMAAN branding** with logo
- **User profile card**: Name, role, logout button
- **Navigation items** (role-dependent):
  - HQ Dashboard (Admin, Office Staff)
  - Staff & Permissions (Admin only)
- **Active Projects list** (Admin, Office Staff) with "Create New" button
- **Field Operations** section with "Field Input" link
- **Settings** link at bottom

---

## 4. Business Rules

| Rule ID | Description |
|---------|-------------|
| BR-001 | A user cannot login if their status is `Inactive` |
| BR-002 | Only Admin can manage users (create, edit, delete, activate/deactivate) |
| BR-003 | The System Admin account (`u-admin`) cannot be deleted |
| BR-004 | Field staff (Munshi, Site Incharge) can only see and work on assigned projects |
| BR-005 | Admin and Office Staff can see and work on ALL projects |
| BR-006 | Expenses saved by Munshi/Site Incharge are locked after 24 hours / 5 days respectively (UI notification only, no backend enforcement yet) |
| BR-007 | Project status can only be toggled by Admin or Office Staff |
| BR-008 | Payment receipts (department payments) can only be recorded by Admin or Office Staff |
| BR-009 | Advances can only be issued by Admin or Office Staff |
| BR-010 | Document upload and deletion is restricted to Admin and Office Staff |
| BR-011 | Petty cash balance is auto-deducted when field staff log expenses |
| BR-012 | File uploads are limited to 5MB |

---

## 5. User Interface Flow

```mermaid
graph TD
    Login["Login Screen"] -->|Authenticate| Home
    
    subgraph Desktop_Flow
        Home["HQ Dashboard"] -->|Click Project| ProjView["Project View"]
        Home -->|New Project| CreateProj["Create Project"]
        Home -->|User Mgmt| UserMgmt["User Management"]
        ProjView -->|Add Entry| FieldEntry["Field Entry"]
        ProjView -->|Expense Dial| ExpenseModal["Expense Detail Modal"]
    end
    
    subgraph Mobile_Flow
        MHome["Mobile Home"] -->|Quick Action| FieldEntry2["Field Entry pre-tab"]
        MHome -->|View Logs| FieldEntry
        MHome -->|Settings| MSettings["Mobile Settings"]
        MSettings -->|Change PIN| ChangePin
        MSettings -->|Logout| Login
    end
    
    FieldEntry -->|Save| Home
    FieldEntry -->|Save| ProjView
```

---

## 6. Data Entities (Functional View)

| Entity | Description | Key Attributes |
|--------|-------------|----------------|
| **User** | Platform user with role and access | id, name, role, phone, pin, assignedProjects, pettyCashBalance, status |
| **Project** | Government infrastructure work | id, name, department, scheme, location, woValue, received, expenses, status, incharge |
| **ExpenseEntry** | Individual expense item under a project | id, category, date, itemName, quantity, rate, amount, vendor, submittedBy |
| **AdvanceEntry** | Advance payment to field staff | id, date, userId, userName, amount, note |
| **ReceiptEntry** | Department payment received | id, date, amount, note |
| **DocumentEntry** | Uploaded file in project vault | id, name, data(base64), type, uploadedAt |
| **LaborEntry** | Worker registered on a project | id, name, type, rate |

---

## 7. Key User Stories

1. **As an Admin**, I want to onboard new staff members with appropriate roles so that they can access the system securely.
2. **As an Admin**, I want to issue petty cash to field staff and track their spending so that site operations run smoothly.
3. **As an Office Staff**, I want to view a dashboard of all active projects with financial summaries so that I can monitor company-wide performance.
4. **As an Office Staff**, I want to drill down into a project's expense details so that I can verify bills and invoices.
5. **As a Site Incharge**, I want to record material received at the site so that the office knows what inventory is available.
6. **As a Munshi**, I want to mark daily labor attendance and note advances so that worker wages can be calculated.
7. **As a Munshi**, I want to log petty cash expenses with voice input so that I can quickly record spending at the site.
8. **As an Admin**, I want to mark a project as completed so that it moves out of the active working sites list.
9. **As a field worker**, I want a mobile-friendly interface so that I can use the system on my phone at the construction site.

---

## 8. Non-Functional Requirements (Brief)

| Requirement | Description |
|-------------|-------------|
| **Performance** | Dashboard KPI calculations must update instantly on data change |
| **Responsiveness** | UI must work on desktop (1024px+) and mobile (320px-400px) |
| **Data Persistence** | State must survive page refreshes (localStorage) |
| **Offline Mode** | UI must indicate offline readiness (mock - no actual offline sync) |

---

## 9. Current Limitations

1. **No server-side authentication** - PIN validation happens purely on client side
2. **No real database persistence** - All data stored in localStorage, PostgreSQL schema exists but not integrated for core workflows
3. **No file storage backend** - Documents stored as base64 in memory/localStorage
4. **Offline mode is UI-only** - No Service Worker or actual offline sync mechanism
5. **Mock OTP** - PIN recovery uses hardcoded OTP `123456`
6. **No audit logs** - Despite the UI mentioning "Edit Audit logs", no audit trail is implemented
