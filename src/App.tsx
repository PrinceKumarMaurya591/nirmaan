import React from 'react';
import { AppProvider, useAppContext } from './store';
import { Layout } from './components/Layout';
import { MobileLayout } from './components/MobileLayout';
import { AdminDashboard } from './components/AdminDashboard';
import { ProjectView } from './components/ProjectView';
import { MunshiEntry } from './components/MunshiEntry';
import { MobileHome } from './components/MobileHome';
import { MobileSettings } from './components/MobileSettings';
import { CreateProject } from './components/CreateProject';
import { UserManagement } from './components/UserManagement';
import { Login } from './components/Login';

function MainContent() {
  const { state } = useAppContext();
  
  if (state.currentView === 'dashboard') return <AdminDashboard />;
  if (state.currentView === 'project') return <ProjectView />;
  if (state.currentView === 'create_project') return <CreateProject />;
  if (state.currentView === 'user_management') return <UserManagement />;
  if (state.currentView === 'munshi_entry') return <MunshiEntry />;
  if (state.currentView === 'mobile_home') return <MobileHome />;
  if (state.currentView === 'mobile_settings') return <MobileSettings />;
  
  return null;
}

function AppContent() {
  const { state } = useAppContext();

  if (!state.currentUser) {
    return <Login />;
  }

  const isMobileRole = state.currentRole === 'Munshi' || state.currentRole === 'Site Incharge';

  if (isMobileRole) {
    return (
      <MobileLayout>
        <MainContent />
      </MobileLayout>
    );
  }

  return (
    <Layout>
      <MainContent />
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
