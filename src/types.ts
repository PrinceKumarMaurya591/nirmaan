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
  submittedBy?: string;
  submittedById?: string;
  submittedByRole?: Role;
}

export interface AdvanceEntry {
  id: string;
  date: string;
  userId: string;
  userName: string;
  userRole: Role;
  amount: number;
  note: string;
}

export interface DocumentEntry {
  id: string;
  name: string;
  data: string;
  type: string;
  uploadedAt: string;
}

export interface LaborEntry {
  id: string;
  name: string;
  type: string;
  rate: number;
  status: string;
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

export interface AppState {
  currentUser: User | null;
  currentRole: Role;
  currentView: AppView;
  selectedProjectId: string | null;
  entryTab?: 'material' | 'logistics' | 'labor' | 'machinery' | 'misc';
  projects: Project[];
  users: User[];
}
