export type Role = 'Admin' | 'Office Staff' | 'Site Incharge' | 'Munshi';

export type AppView = 'dashboard' | 'project' | 'munshi_entry' | 'mobile_home' | 'mobile_settings' | 'create_project' | 'user_management' | 'attendance';

export interface User {
  id: string;
  name: string;
  role: Role;
  phone: string;
  pin: string;
  assignedProjects: string[]; // Project IDs
  status: 'Active' | 'Inactive';
  pettyCashBalance?: number;
  photo?: string;
  addressProof?: string;
}

export interface ExpenseBreakdown {
  material: number;
  shifting: number;
  labor: number;
  machinery: number;
  misc: number;
}

export interface ReceiptEntry {
  id: string;
  date: string;
  amount: number;
  note: string;
}

export interface ExpenseEntry {
  id: string;
  category: 'material' | 'shifting' | 'labor' | 'machinery' | 'misc';
  date: string;
  itemName: string;
  quantity: string;
  rate: number;
  amount: number;
  vendor: string;
  vehicleNo?: string;
  hasInvoice?: boolean;
  photo?: string;
  submittedBy?: string;
  submittedById?: string;
  submittedByRole?: Role;
  status?: 'Pending Approval' | 'Approved' | 'Rejected';
  paidBy?: 'petty_cash' | 'office' | 'unpaid';
}

export interface AdvanceEntry {
  id: string;
  date: string;
  userId: string;
  userName: string;
  userRole: Role;
  amount: number;
  note: string;
  proofPhoto?: string;
}

export interface DocumentEntry {
  id: string;
  name: string;
  data: string;
  type: string;
  uploadedAt: string;
}

export interface LaborAttendance {
  date: string;
  status: string; // 'P' | 'A' | 'H'
  advance: number;
}

export interface LaborEntry {
  id: string;
  name: string;
  type: string;
  customType?: string;
  rate: number;
  phone?: string;
  address?: string;
  photo?: string;
  attendance?: LaborAttendance[];
  status?: string;
  advance?: string;
}

export interface Project {
  id: string;
  name: string;
  department: string;
  scheme: string;
  location: string;
  woValue: number;
  received: number;
  receiptsHistory?: ReceiptEntry[];
  expenseItems?: ExpenseEntry[];
  advanceHistory?: AdvanceEntry[];
  documents?: DocumentEntry[];
  labors?: LaborEntry[];
  expenses: ExpenseBreakdown;
  status: 'Active' | 'Completed' | 'Upcoming';
  incharge: string;
}

export interface Notification {
  id: string;
  message: string;
  read: boolean;
  time: string;
}

export interface AppState {
  currentUser: User | null;
  currentRole: Role;
  currentView: AppView;
  selectedProjectId: string | null;
  entryTab?: 'material' | 'logistics' | 'labor' | 'machinery' | 'misc';
  projects: Project[];
  users: User[];
  notifications: Notification[];
  searchQuery?: string;
  language?: 'en' | 'hi';
  isSynced?: boolean;
  hasAdmin?: boolean;
}
