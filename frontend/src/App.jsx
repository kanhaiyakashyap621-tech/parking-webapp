import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Components
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import EntryForm from './pages/EntryForm';
import ExitForm from './pages/ExitForm';
import SlotViewer from './pages/SlotViewer';
import MonthlyPass from './pages/MonthlyPass';
import AICameraConsole from './pages/AICameraConsole';
import FindBike from './pages/FindBike';
import Reports from './pages/Reports';
import AdminSettings from './pages/AdminSettings';

// Secure Route Gate Keeper
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0B0F19]">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Layout grid wrapper
const DashboardLayout = () => {
  return (
    <div className="flex bg-[#0B0F19] min-h-screen text-slate-200">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
        <Navbar />
        <main className="flex-grow p-1">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/entry" element={<EntryForm />} />
            <Route path="/exit" element={<ExitForm />} />
            <Route path="/slots" element={<SlotViewer />} />
            <Route path="/monthly-pass" element={<MonthlyPass />} />
            <Route path="/ai-camera" element={<AICameraConsole />} />
            <Route path="/find-bike" element={<FindBike />} />
            <Route path="/reports" element={<Reports />} />
            <Route 
              path="/admin-panel" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminSettings />
                </ProtectedRoute>
              } 
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route 
            path="/*" 
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </AuthProvider>
    </Router>
  );
}
