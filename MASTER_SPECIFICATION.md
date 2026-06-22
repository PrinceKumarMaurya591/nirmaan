# 🏗️ Thikedar - Construction Management Platform
## Master Product & Technical Specification Document

**Version:** 1.0.0  
**Domain:** Construction Site & Project Management SaaS / Cloud Solution  
**Status:** Production Ready  

---

## 1. Executive Summary
Thikedar is a comprehensive mobile-first web application designed specifically for the unique operational, cash-flow, and site-tracking needs of civil contractors and construction companies. It standardizes the workflow of ground-level staff (Munshi, Site Incharge) and centralizes visibility for administration (Admins, Office Staff). By bridging the gap between site execution and office accounting, the platform minimizes leakages, enforces granular expense approvals, and digitizes legacy paper-based workflows.

---

## 2. Core Problem Solved
Historically, construction contractors struggle with:
1. **Unaccounted Petty Cash:** Site managers/Munshis execute daily transactions (labor, material shifting) using petty cash. This leads to untracked spending or delayed reporting.
2. **Fragmented Documentation:** Invoices, weighbridge slips (Dharam Kanta), and material receipts are lost on-site.
3. **Decentralized Data:** Lack of cross-project visibility leaves company owners managing business through unstructured WhatsApp groups and phone calls.
4. **Digital Literacy Barrier:** Ground staff have low technical literacy, often struggling with complex applications and non-native languages.

---

## 3. Key Differentiators / Patentable Features
*   **Hierarchical Ledger & Unified Approval Engine:** A dual-mode expense management system that natively handles both direct company payouts ("Unpaid/Office to Pay") and site-level cash flow ("Paid by Me/Petty cash").
*   **Bilingual Accessibility Engine:** 1-Tap toggle (English/Hindi) mapped dynamically to domain-specific terminology (e.g. Labour -> मज़दूर, Shifting -> शिफ्टिंग / भाड़ा).
*   **Role-Bounded Progressive UI:** Distinct UI layouts depending on whether the user is an Admin (Macro-Level Dashboard), Office Staff (Verification & Payout), or a Site Munshi (Micro-form, image-capture UI).
*   **Smart Photo Compressor & OCR Readiness:** Client-side Base64 compression pipeline tailored for harsh network conditions, allowing offline-capable receipts capture natively in iOS/Android Safari & Chrome.

---

## 4. Role Hierarchy & Access Matrix

### 1. Admin (Company Owner)
*   **Abilities:** View all projects, assign roles, approve petty cash expenses, grant virtual petty cash, view overall P&L, system configuration.

### 2. Office Staff (Accountant/Verifier)
*   **Abilities:** Read-access to all project metrics, capability to approve 'Office Payout' requests, track material bills, clear dues, block/verify workers.

### 3. Site Incharge (Project Manager)
*   **Abilities:** Manage specific assigned projects, receive petty cash, approve localized labor requests, track project progression.

### 4. Munshi / Mate (Site Supervisor)
*   **Abilities:** Solely restricted to daily data entry (Labor attendance/wages, Machinery hours, Material receipts, Shifting trips, Misc Cash usage). Uploads camera proofs.

---

## 5. Technical Architecture

### 1. Frontend & Client Engine
*   **Framework:** React 18+ via Vite (Single Page Application).
*   **Typed Foundation:** TypeScript for strict domain modelling.
*   **Styling:** Tailwind CSS (bespoke internal design system, mobile-optimized touch-first components).
*   **Icons & Assets:** Lucide React for consistent vector iconography.
*   **Routing:** Custom state-based view switching for ultra-lean footprint and zero-reload navigation.

### 2. Backend & Data Layer
*   **Runtime:** Node.js (Express.js middleware).
*   **Database:** PostgreSQL (Relational Cloud DB).
*   **ORM / Query Builder:** Drizzle ORM for type-safe schema synchronization.
*   **Real-time DB / Local Caching:** React Context `AppContext` with isomorphic LocalStorage persistence (`thikedar_state`) for seamless offline-fallback capabilities.

### 3. Key Services
*   **Image Compression pipeline:** A custom `resizeImage` Canvas-based proxy that downscales high-res mobile photos to standard 80% JPEG representations to preserve database payload limits (Postgres/Base64 limits).
*   **Authentication:** Dual-factor abstraction via Phone Number & PIN methodology utilizing `localStorage` and React Context for persistent sessions.

---

## 6. Detailed Domain Schema (PostgreSQL schema map)

### `users` Entity
Tracks employees, permissions, and virtual fund wallets.
*   `id` (PK, uuid)
*   `name`, `phone`, `pin`
*   `role` (Enum: Admin, Office Staff, Site Incharge, Munshi)
*   `petty_cash_balance` (Tracks virtual cash available with the individual)
*   `assigned_projects` (JSONB relationship mapping a user to multiple specific projects)

### `projects` Entity
Primary anchor for all site activities.
*   `id` (PK, uuid)
*   `name`, `location`, `budget`, `department`, `scheme`, `incharge`, `woValue`
*   `expenseItems` (JSON Array capturing all nested transactions with unified `ExpenseEntry` type).

### `ExpenseEntry` (Core interface logic handling)
Used to standardize financial permutations inside a project.
*   `category`: material | shifting | labor | machinery | misc
*   `amount`: monetary value
*   `paidBy`: "petty_cash" (Paid by Munshi) | "office" (Paid by Head office) | "unpaid" (Pending payment)
*   `status`: "Pending Approval" | "Approved" | "Rejected"
*   `photo`: Image proof/Base64 receipt

---

## 7. Operational Workflows

### A. The "Munshi" Site Entry Flow
1. Munshi selects project and selects Entry Module (Material / Logistics / Labor / Machinery / Petty Cash).
2. Munshi enters parameters (e.g. 5 Tractor Trips).
3. Munshi specifies **Payment Route**: (Paid via Petty Cash OR Pending from Office).
4. Item is injected into Project scope as `Pending Approval`.

### B. The "Admin/Office" Payment Flow
1. Admin reviews `Pending Approval` queue.
2. If Approved & originally marked as `petty_cash`, the system atomically deducts the expense from the Munshi's `petty_cash_balance`.
3. If Approved & marked as `unpaid`, it converts to `office` (meaning corporate has cleared the invoice).
4. Real-time Project "Expense vs. Revenue" trackers recalculate the project's profitability dynamically.

---

## 8. Scalability & Future Roadmap
*   **Real-time Push Notifications:** Firebase Cloud Messaging to alert Munshis instantly when their Petty cash is replenished or an invoice is rejected.
*   **Offline First with Sync:** Refactoring the LocalStorage caching layer to a full IndexedDB/Service Worker PWA stack, allowing queueing of forms when cellular coverage drops on remote sites.
*   **Biometric Signatures:** Native device biometric (TouchID/FaceID) integration to replace standard PIN codes for transaction approvals.
*   **Geofencing Logistics:** GPS bounds validation for labor attendance, ensuring Munshis only submit data when physically within a 500m radius of the active site coordinates.

---

**Prepared For:** Abhishek Rai  
**Purpose:** Internal Architecture Reference, Blueprint for Scaling, and Documentation for IP/Patent & Software Copyright Registration.
