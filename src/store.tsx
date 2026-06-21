import React, { createContext, useContext, useState } from 'react';
import { AppState, Project, Role, AppView, User } from './types';

const mockUsers: User[] = [
  { id: 'u-admin', name: 'System Admin', role: 'Admin', phone: '9999999999', pin: '1234', assignedProjects: [], status: 'Active', pettyCashBalance: 0 }
];

const mockProjects: Project[] = [];

const initialState: AppState = {
  currentUser: null,
  currentRole: 'Admin',
  currentView: 'dashboard',
  selectedProjectId: '',
  projects: mockProjects,
  users: mockUsers
};

interface AppContextType {
  state: AppState;
  login: (phone: string, pin: string) => boolean | { error: string };
  logout: () => void;
  resetPin: (phone: string, newPin: string) => boolean;
  setRole: (role: Role) => void;
  setView: (view: AppView, projectId?: string) => void;
  addProject: (project: Omit<Project, 'id' | 'received' | 'expenses' | 'status'>) => void;
  updateProject: (projectId: string, updates: Partial<Project>) => void;
  addUser: (user: Omit<User, 'id'>) => void;
  updateUser: (userId: string, updates: Partial<User>) => void;
  toggleUserStatus: (userId: string) => void;
  deleteUser: (userId: string) => void;
  setEntryTab: (tab: 'material'|'logistics'|'labor'|'machinery'|'misc') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('thikedar_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          // If the cached users is missing the admin, ensure the admin persists
          if (!parsed.users || parsed.users.length === 0) parsed.users = mockUsers;
          return { ...initialState, ...parsed };
        }
      } catch(e) {}
    }
    return initialState;
  });

  React.useEffect(() => {
    localStorage.setItem('thikedar_state', JSON.stringify(state));
  }, [state]);

  const login = (phone: string, pin: string): boolean | { error: string } => {
    const user = state.users.find(u => u.phone === phone && u.pin === pin);
    if (user) {
      if (user.status === 'Inactive') return { error: 'Your account is inactive. Please contact the administrator.' };
      let view: AppView = 'dashboard';
      if (user.role === 'Munshi' || user.role === 'Site Incharge') view = 'mobile_home';
      
      setState(prev => ({
        ...prev,
        currentUser: user,
        currentRole: user.role, // sync for legacy components
        currentView: view
      }));
      return true;
    }
    return false;
  };

  const logout = () => {
    setState(prev => ({
      ...prev,
      currentUser: null,
      currentView: 'dashboard'
    }));
  };

  const resetPin = (phone: string, newPin: string): boolean => {
    const userIndex = state.users.findIndex(u => u.phone === phone);
    if (userIndex !== -1) {
      setState(prev => {
        const updatedUsers = [...prev.users];
        updatedUsers[userIndex] = { ...updatedUsers[userIndex], pin: newPin };
        return { ...prev, users: updatedUsers };
      });
      return true;
    }
    return false;
  };

  const setRole = (role: Role) => {
    setState(prev => {
      // Automatic view routing based on role
      let newView = prev.currentView;
      if (role === 'Munshi' || role === 'Site Incharge') {
        newView = 'mobile_home';
      } else if (newView === 'munshi_entry' || newView === 'mobile_home' || newView === 'mobile_settings' || newView === 'attendance') {
        newView = 'dashboard';
      }
      return { ...prev, currentRole: role, currentView: newView };
    });
  };

  const setView = (view: AppView, projectId?: string) => {
    setState(prev => ({
      ...prev,
      currentView: view,
      selectedProjectId: projectId !== undefined ? projectId : prev.selectedProjectId
    }));
  };

  const addUser = (userData: Omit<User, 'id'>) => {
    setState(prev => ({
      ...prev,
      users: [...prev.users, { ...userData, id: `u-${Date.now()}`, status: 'Active' }]
    }));
  };

  const toggleUserStatus = (userId: string) => {
    setState(prev => ({
      ...prev,
      users: prev.users.map(u => u.id === userId ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' } : u)
    }));
  };

  const updateUser = (userId: string, updates: Partial<User>) => {
    setState(prev => ({
      ...prev,
      users: prev.users.map(u => u.id === userId ? { ...u, ...updates } : u)
    }));
  };

  const deleteUser = (userId: string) => {
    // Prevent deletion of sys admin
    if (userId === 'u-admin') return;
    setState(prev => ({
      ...prev,
      users: prev.users.filter(u => u.id !== userId)
    }));
  };

  const addProject = (projectData: Omit<Project, 'id' | 'received' | 'expenses' | 'status'>) => {
    const newProject: Project = {
      id: `p-${Date.now()}`,
      ...projectData,
      received: 0,
      expenses: { material: 0, shifting: 0, labor: 0, machinery: 0, misc: 0 },
      status: 'Active'
    };
    setState(prev => ({
      ...prev,
      projects: [...prev.projects, newProject],
      currentView: 'project',
      selectedProjectId: newProject.id
    }));
  };

  const updateProject = (projectId: string, updates: Partial<Project>) => {
    setState(prev => ({
      ...prev,
      projects: prev.projects.map(p => {
        if (p.id === projectId) {
          const updatedProject = { ...p, ...updates };
          
          if (updates.expenseItems) {
            // Recalculate expenses breakdown
            const newExpenses = { material: 0, shifting: 0, labor: 0, machinery: 0, misc: 0 };
            updates.expenseItems.forEach(item => {
              if (item.category === 'material') newExpenses.material += item.amount;
              if (item.category === 'logistics' || item.category === 'shifting') newExpenses.shifting += item.amount;
              if (item.category === 'labor') newExpenses.labor += item.amount;
              if (item.category === 'machinery') newExpenses.machinery += item.amount;
              if (item.category === 'misc') newExpenses.misc += item.amount;
            });
            updatedProject.expenses = newExpenses;
          }
          
          return updatedProject;
        }
        return p;
      })
    }));
  };

  const setEntryTab = (tab: 'material'|'logistics'|'labor'|'machinery'|'misc') => {
    setState(prev => ({...prev, entryTab: tab}));
  };

  return (
    <AppContext.Provider value={{ state, login, logout, resetPin, setRole, setView, addProject, updateProject, addUser, updateUser, toggleUserStatus, deleteUser, setEntryTab }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
