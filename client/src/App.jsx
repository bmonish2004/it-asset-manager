import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import MyAssets from './pages/MyAssets';
import Inventory from './pages/Inventory';
import Categories from './pages/Categories';
import Companies from './pages/Companies';
import CompanyDetail from './pages/CompanyDetail';
import Employees from './pages/Employees';
import AssetDetail from './pages/AssetDetail';
import EmployeeDetail from './pages/EmployeeDetail';
import Assignments from './pages/Assignments';
import Tickets from './pages/Tickets';
import Alerts from './pages/Alerts';
import Reports from './pages/Reports';
import Audit from './pages/Audit';
import Users from './pages/Users';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Layout>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/my-assets" element={<MyAssets />} />
                    <Route path="/inventory" element={<ProtectedRoute permissions={['view_assets', 'manage_assets']}><Inventory /></ProtectedRoute>} />
                    <Route path="/categories" element={<ProtectedRoute permissions={['view_assets', 'manage_assets']}><Categories /></ProtectedRoute>} />
                    <Route path="/companies" element={<ProtectedRoute permissions={['view_assets', 'manage_assets', 'manage_users']}><Companies /></ProtectedRoute>} />
                    <Route path="/companies/:id" element={<ProtectedRoute permissions={['view_assets', 'manage_assets', 'manage_users']}><CompanyDetail /></ProtectedRoute>} />
                    <Route path="/employees" element={<ProtectedRoute permissions={['view_assets', 'manage_assignments', 'manage_users']}><Employees /></ProtectedRoute>} />
                    <Route path="/assets/:id" element={<ProtectedRoute permissions={['view_assets', 'manage_assets']}><AssetDetail /></ProtectedRoute>} />
                    <Route path="/users/:id" element={<ProtectedRoute permissions={['manage_users', 'manage_assignments', 'view_assets']}><EmployeeDetail /></ProtectedRoute>} />
                    <Route path="/assignments" element={<ProtectedRoute permissions={['manage_assignments', 'view_assets']}><Assignments /></ProtectedRoute>} />
                    <Route path="/tickets" element={<ProtectedRoute permissions={['view_tickets', 'create_tickets', 'manage_tickets']}><Tickets /></ProtectedRoute>} />
                    <Route path="/alerts" element={<ProtectedRoute permissions={['view_alerts', 'manage_maintenance']}><Alerts /></ProtectedRoute>} />
                    <Route path="/reports" element={<ProtectedRoute permissions={['export_reports']}><Reports /></ProtectedRoute>} />
                    <Route path="/audit" element={<ProtectedRoute permissions={['view_assets', 'manage_assets', 'manage_users']}><Audit /></ProtectedRoute>} />
                    <Route path="/users" element={<ProtectedRoute permissions={['manage_users']}><Users /></ProtectedRoute>} />
                  </Routes>
                </Layout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}