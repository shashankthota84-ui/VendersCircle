// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import ProtectedRoute from './routes/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import MarketplacePage from './pages/MarketplacePage';
import GroupPurchasesPage from './pages/GroupPurchasesPage';
import GroupOrderDetailPage from './pages/GroupOrderDetailPage';
import SuppliersPage from './pages/SuppliersPage';
import SupplierDetailPage from './pages/SupplierDetailPage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import MessagesPage from './pages/MessagesPage';
import ReviewsPage from './pages/ReviewsPage';
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';

import BuyerDashboard from './pages/buyer/BuyerDashboard';
import SupplierDashboard from './pages/supplier/SupplierDashboard';
import SupplierProductsPage from './pages/supplier/SupplierProductsPage';
import SupplierOpportunitiesPage from './pages/supplier/SupplierOpportunitiesPage';
import SupplierBidsPage from './pages/supplier/SupplierBidsPage';
import SupplierOrdersPage from './pages/supplier/SupplierOrdersPage';
import SupplierAnalyticsPage from './pages/supplier/SupplierAnalyticsPage';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminSuppliersPage from './pages/admin/AdminSuppliersPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminGroupOrdersPage from './pages/admin/AdminGroupOrdersPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';

// Helper to keep role-protected routes short and readable
const guard = (page, roles) => <ProtectedRoute allowedRoles={roles}>{page}</ProtectedRoute>;

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <Toaster
            position="top-right"
            richColors
            toastOptions={{
              style: { borderRadius: '14px', border: '1px solid rgba(35, 107, 69, 0.15)' },
            }}
          />

          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/suppliers" element={<SuppliersPage />} />
            <Route path="/suppliers/:id" element={<SupplierDetailPage />} />
            <Route path="/group-orders/:id" element={<GroupOrderDetailPage />} />

            {/* Buyer & Shared Protected Routes */}
            <Route path="/buyer/dashboard" element={guard(<BuyerDashboard />, ['buyer', 'admin'])} />
            <Route path="/group-orders" element={guard(<GroupPurchasesPage />, ['buyer', 'supplier', 'admin'])} />
            <Route path="/orders" element={guard(<OrdersPage />, ['buyer', 'admin'])} />
            <Route path="/orders/:id" element={guard(<OrderDetailPage />, ['buyer', 'supplier', 'admin'])} />
            <Route path="/messages" element={guard(<MessagesPage />)} />
            <Route path="/reviews" element={guard(<ReviewsPage />)} />
            <Route path="/notifications" element={guard(<NotificationsPage />)} />
            <Route path="/profile" element={guard(<ProfilePage />)} />

            {/* Supplier Routes */}
            <Route path="/supplier/dashboard" element={guard(<SupplierDashboard />, ['supplier', 'admin'])} />
            <Route path="/supplier/products" element={guard(<SupplierProductsPage />, ['supplier', 'admin'])} />
            <Route path="/supplier/opportunities" element={guard(<SupplierOpportunitiesPage />, ['supplier', 'admin'])} />
            <Route path="/supplier/bids" element={guard(<SupplierBidsPage />, ['supplier', 'admin'])} />
            <Route path="/supplier/orders" element={guard(<SupplierOrdersPage />, ['supplier', 'admin'])} />
            <Route path="/supplier/analytics" element={guard(<SupplierAnalyticsPage />, ['supplier', 'admin'])} />
            <Route path="/supplier/messages" element={guard(<MessagesPage />, ['supplier', 'admin'])} />
            <Route path="/supplier/profile" element={guard(<ProfilePage />, ['supplier', 'admin'])} />

            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={guard(<AdminDashboard />, ['admin'])} />
            <Route path="/admin/users" element={guard(<AdminUsersPage />, ['admin'])} />
            <Route path="/admin/suppliers" element={guard(<AdminSuppliersPage />, ['admin'])} />
            <Route path="/admin/products" element={guard(<AdminProductsPage />, ['admin'])} />
            <Route path="/admin/group-orders" element={guard(<AdminGroupOrdersPage />, ['admin'])} />
            <Route path="/admin/orders" element={guard(<AdminOrdersPage />, ['admin'])} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
