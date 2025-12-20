import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { RefreshProvider } from './contexts/RefreshContext';
import { useAuth } from './hooks/useAuth';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { LoginForm } from './components/auth/LoginForm';
import SignUpForm from './components/auth/SignUpForm';
import { TakeToken } from './components/customer/TakeToken';
import { TokenStatusDetail } from './components/customer/TokenStatusDetail';
import CustomerProfile from './components/customer/CustomerProfile';
import EmployeeProfile from './components/employee/EmployeeProfile';
import AdminProfile from './components/admin/AdminProfile';
import MyTokens from './components/customer/MyTokens';
import Navbar from './components/common/Navbar_NEW';
import EmployeeDashboard from './components/employee/EmployeeDashboard';
import CounterOperationsPanel from './components/employee/CounterOperationsPanel';
import EmployeeHeldTokensPage from './pages/EmployeeHeldTokensPage';
import EmployeeCompletedTokensPage from './pages/EmployeeCompletedTokensPage';
import EmployeeCancelledTokensPage from './pages/EmployeeCancelledTokensPage';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { QueueStatusAnalytics } from './pages/AdminPages';
import { QueueRebalancing } from './components/admin/QueueRebalancing';
import BranchManagement from './components/admin/BranchManagement';
import BranchDetails from './components/admin/BranchDetails';
import ServiceList from './pages/ServiceList';
import ServiceForm from './pages/ServiceForm';
import ServiceDetail from './pages/ServiceDetail';
import UserManagement from './pages/UserManagement';
import UserDetail from './pages/UserDetail';
import UserEditForm from './pages/UserEditForm';
import TokenHistory from './components/admin/TokenHistory';
import AdminSettings from './components/admin/AdminSettings';

const AppContent = () => {
  const { user } = useAuth();
  
  // Smart home redirect based on role
  const getHomePath = () => {
    if (!user) return '/login';
    
    const role = (user.role || '').toUpperCase();
    if (role === 'ADMIN') return '/admin/dashboard';
    if (role === 'EMPLOYEE') return '/employee/counter';
    if (role === 'CUSTOMER') return '/customer/dashboard';
    
    return '/login';
  };
  
  return (
    <>
      {user && <Navbar />}
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginForm />} />
        <Route path="/signup" element={<SignUpForm />} />

        {/* Customer Routes */}
        <Route
          path="/customer/dashboard"
          element={
            <ProtectedRoute requiredRole="CUSTOMER">
              <TakeToken />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/token/:tokenNumber"
          element={
            <ProtectedRoute requiredRole="CUSTOMER">
              <TokenStatusDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/profile"
          element={
            <ProtectedRoute requiredRole="CUSTOMER">
              <CustomerProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/my-tokens"
          element={
            <ProtectedRoute requiredRole="CUSTOMER">
              <MyTokens />
            </ProtectedRoute>
          }
        />

        {/* Employee Routes */}
        <Route
          path="/employee/counter"
          element={
            <ProtectedRoute requiredRole="EMPLOYEE">
              <EmployeeDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employee/operations"
          element={
            <ProtectedRoute requiredRole="EMPLOYEE">
              <CounterOperationsPanel />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employee/held"
          element={
            <ProtectedRoute requiredRole="EMPLOYEE">
              <EmployeeHeldTokensPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employee/completed"
          element={
            <ProtectedRoute requiredRole="EMPLOYEE">
              <EmployeeCompletedTokensPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employee/cancelled"
          element={
            <ProtectedRoute requiredRole="EMPLOYEE">
              <EmployeeCancelledTokensPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employee/profile"
          element={
            <ProtectedRoute requiredRole="EMPLOYEE">
              <EmployeeProfile />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/queue-status-analytics"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <QueueStatusAnalytics />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/queue-rebalancing"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <QueueRebalancing />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/token-history"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <TokenHistory />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/profile"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <AdminProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <AdminSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/branches"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <BranchManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/branches/:branchId"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <BranchDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/services"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <ServiceList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/services/new"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <ServiceForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/services/:id/edit"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <ServiceForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/services/:id"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <ServiceDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/services/code/:code"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <ServiceDetail />
            </ProtectedRoute>
          }
        />

        {/* User Management Routes - Admin only */}
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <UserManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users/:userId"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <UserDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users/:userId/edit"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <UserEditForm />
            </ProtectedRoute>
          }
        />

        {/* Home Route - Smart redirect */}
        <Route path="/" element={<Navigate to={getHomePath()} replace />} />
        
        {/* Unauthorized */}
        <Route
          path="/unauthorized"
          element={
            <div className="p-8 text-center">
              <h1 className="text-2xl font-bold mb-4 text-red-600">Unauthorized</h1>
              <p className="mb-4">You do not have permission to view that page.</p>
              <a href="/login" className="text-blue-500 hover:underline">
                Go to Login
              </a>
            </div>
          }
        />

        {/* Catch all - redirect to home */}
        <Route path="*" element={<Navigate to={getHomePath()} replace />} />
      </Routes>
    </>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <RefreshProvider>
            <AppContent />
          </RefreshProvider>
        </NotificationProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;