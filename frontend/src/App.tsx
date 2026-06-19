import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Shipments from './pages/Shipments';
import ShipmentDetails from './pages/ShipmentDetails';
import Warehouses from './pages/Warehouses';
import Customs from './pages/Customs';
import AuditLogs from './pages/AuditLogs';
import Analytics from './pages/Analytics';
import Users from './pages/Users';
import Settings from './pages/Settings';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1
    }
  }
});

// Guarded Route component
const GuardedRoute: React.FC<{ children: React.ReactNode; roles?: string[] }> = ({ children, roles }) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-brand-bg font-mono text-xs text-brand-muted">
        VERIFYING OPERATION HANDSHAKE KEYS...
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <DashboardLayout>{children}</DashboardLayout>;
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <SocketProvider>
            <Routes>
              {/* Public Gateway Login */}
              <Route path="/login" element={<Login />} />

              {/* Guarded Console Pages */}
              <Route
                path="/"
                element={
                  <GuardedRoute>
                    <Dashboard />
                  </GuardedRoute>
                }
              />
              <Route
                path="/shipments"
                element={
                  <GuardedRoute>
                    <Shipments />
                  </GuardedRoute>
                }
              />
              <Route
                path="/shipments/:id"
                element={
                  <GuardedRoute>
                    <ShipmentDetails />
                  </GuardedRoute>
                }
              />
              <Route
                path="/warehouses"
                element={
                  <GuardedRoute roles={['Admin', 'Operations Manager', 'Warehouse Manager']}>
                    <Warehouses />
                  </GuardedRoute>
                }
              />
              <Route
                path="/customs"
                element={
                  <GuardedRoute roles={['Admin', 'Operations Manager', 'Customs Officer']}>
                    <Customs />
                  </GuardedRoute>
                }
              />
              <Route
                path="/audit"
                element={
                  <GuardedRoute roles={['Admin', 'Operations Manager']}>
                    <AuditLogs />
                  </GuardedRoute>
                }
              />
              <Route
                path="/analytics"
                element={
                  <GuardedRoute roles={['Admin', 'Operations Manager']}>
                    <Analytics />
                  </GuardedRoute>
                }
              />
              <Route
                path="/users"
                element={
                  <GuardedRoute roles={['Admin']}>
                    <Users />
                  </GuardedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <GuardedRoute>
                    <Settings />
                  </GuardedRoute>
                }
              />

              {/* Redirect any other address back to main dashboard console */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </SocketProvider>
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
};
export default App;
