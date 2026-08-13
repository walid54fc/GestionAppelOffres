import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import DashboardPage from './pages/Dashboard';
import AppelOffres from './pages/AppelOffres';
import Soumissionnaires from './pages/Soumissionnaires';
import Offres from './pages/Offres';
import ActesEngagement from './pages/ActesEngagement';
import Utilisateurs from './pages/Utilisateurs';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/appels-offre" element={<AppelOffres />} />
        <Route path="/soumissionnaires" element={<Soumissionnaires />} />
        <Route path="/offres" element={<Offres />} />
        <Route path="/actes-engagement" element={<ActesEngagement />} />
        <Route path="/utilisateurs" element={<Utilisateurs />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
