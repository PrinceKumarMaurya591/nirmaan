import React, { createContext, useContext, useState } from 'react';
import { AppState, Project, Role, AppView, User } from './types';

const mockProjects: Project[] = [];

const initialState: AppState = {
  currentUser: null,
  currentRole: 'Admin',
  currentView: 'dashboard',
  selectedProjectId: '',
  projects: mockProjects,
  users: [],
  notifications: [],
  isSynced: false,
  hasAdmin: true, // assume true until checked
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
  markNotificationsRead: () => void;
  addNotification: (message: string) => void;
  setSearchQuery: (query: string) => void;
  setLanguage: (lang: 'en' | 'hi') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('thikedar_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return { ...initialState, ...parsed, isSynced: false }; // always force check on load
        }
      } catch(e) {}
    }
    return initialState;
  });

  React.useEffect(() => {
    localStorage.setItem('thikedar_state', JSON.stringify(state));
  }, [state]);

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, projectsRes, setupRes] = await Promise.all([
          fetch('/api/users'),
          fetch('/api/projects'),
          fetch('/api/system/setup-status')
        ]);
        
        let hasAdmin = true;
        if (setupRes.ok) {
          const setup = await setupRes.json();
          hasAdmin = setup.hasAdmin;
        }

        if (usersRes.ok && projectsRes.ok) {
          const fetchedUsers = await usersRes.json();
          const fetchedProjects = await projectsRes.json();
          setState(prev => ({
            ...prev,
            users: fetchedUsers.length > 0 ? fetchedUsers.map((u: any) => ({...u, assignedProjects: u.assigned_projects || [], pettyCashBalance: u.petty_cash_balance, addressProof: u.address_proof})) : prev.users,
            projects: fetchedProjects.length > 0 ? fetchedProjects : prev.projects,
            isSynced: true,
            hasAdmin: hasAdmin
          }));
        } else {
           setState(prev => ({ ...prev, isSynced: true, hasAdmin }));
        }
      } catch (e) {
        console.error("Failed to sync DB", e);
        setState(prev => ({ ...prev, isSynced: true })); // fallback so app doesn't hang
      }
    };
    fetchData();
  }, []);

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

  const addUser = async (userData: Omit<User, 'id'>) => {
    const newUser = { ...userData, id: `u-${Date.now()}`, status: 'Active' };
    setState(prev => ({
      ...prev,
      users: [...prev.users, newUser as User]
    }));
    await fetch('/api/users', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(newUser) });
  };

  const toggleUserStatus = async (userId: string) => {
    const userToToggle = state.users.find(u => u.id === userId);
    if (!userToToggle) return;
    const newStatus = userToToggle.status === 'Active' ? 'Inactive' : 'Active';
    setState(prev => ({
      ...prev,
      users: prev.users.map(u => u.id === userId ? { ...u, status: newStatus } : u)
    }));
    await fetch(`/api/users/${userId}`, { method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ status: newStatus }) });
  };

  const updateUser = async (userId: string, updates: Partial<User>) => {
    setState(prev => ({
      ...prev,
      users: prev.users.map(u => u.id === userId ? { ...u, ...updates } : u)
    }));
    await fetch(`/api/users/${userId}`, { method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(updates) });
  };

  const deleteUser = async (userId: string) => {
    if (userId === 'u-admin') return;
    setState(prev => ({
      ...prev,
      users: prev.users.filter(u => u.id !== userId)
    }));
    await fetch(`/api/users/${userId}`, { method: 'DELETE' });
  };

  const addProject = async (projectData: Omit<Project, 'id' | 'received' | 'expenses' | 'status'>) => {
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
    await fetch('/api/projects', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(newProject) });
  };

  const updateProject = async (projectId: string, updates: Partial<Project>) => {
    let finalProject: Project | null = null;
    setState(prev => ({
      ...prev,
      projects: prev.projects.map(p => {
        if (p.id === projectId) {
          const updatedProject = { ...p, ...updates };
          
          if (updates.expenseItems) {
            // Recalculate expenses breakdown
            const newExpenses = { material: 0, shifting: 0, labor: 0, machinery: 0, misc: 0 };
            updates.expenseItems.forEach(item => {
              if (item.status === 'Pending Approval' || item.status === 'Rejected') return;
              if (item.category === 'material') newExpenses.material += item.amount;
              if (item.category === 'shifting') newExpenses.shifting += item.amount;
              if (item.category === 'labor') newExpenses.labor += item.amount;
              if (item.category === 'machinery') newExpenses.machinery += item.amount;
              if (item.category === 'misc') newExpenses.misc += item.amount;
            });
            updatedProject.expenses = newExpenses;
          }
          finalProject = updatedProject;
          return updatedProject;
        }
        return p;
      })
    }));
    if (finalProject) {
      // Send the entire updated project document to save it correctly especially JSON fields
      await fetch(`/api/projects/${projectId}`, { method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(finalProject) });
    }
  };

  const setEntryTab = (tab: 'material'|'logistics'|'labor'|'machinery'|'misc') => {
    setState(prev => ({...prev, entryTab: tab}));
  };

  const addNotification = (message: string) => {
    setState(prev => ({
      ...prev,
      notifications: [{
        id: `notif_${Date.now()}`,
        message,
        read: false,
        time: new Date().toISOString()
      }, ...(prev.notifications || [])].slice(0, 50)
    }));
  };

  const markNotificationsRead = () => {
    setState(prev => ({
      ...prev,
      notifications: (prev.notifications || []).map(n => ({...n, read: true}))
    }));
  };

  const setSearchQuery = (query: string) => setState(prev => ({ ...prev, searchQuery: query }));
  const setLanguage = (lang: 'en' | 'hi') => setState(prev => ({ ...prev, language: lang }));

  return (
    <AppContext.Provider value={{ state, login, logout, resetPin, setRole, setView, addProject, updateProject, addUser, updateUser, toggleUserStatus, deleteUser, setEntryTab, markNotificationsRead, addNotification, setSearchQuery, setLanguage }}>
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
