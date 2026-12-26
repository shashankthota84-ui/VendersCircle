// Part 5 - Public, Auth & Buyer Marketplace Pages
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

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <Toaster
            position="top-right"
            richColors
            toastOptions={{
              style: {
                borderRadius: '14px',
                border: '1px solid rgba(35, 107, 69, 0.15)',
              },
            }}
          />

          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/suppliers" element={<SuppliersPage />} />
            <Route path="/suppliers/:id" element={<SupplierDetailPage />} />
            <Route path="/group-orders/:id" element={<GroupOrderDetailPage />} />

            {/* Buyer routes */}
            <Route
              path="/buyer/dashboard"
              element={
                <ProtectedRoute allowedRoles={['buyer', 'admin']}>
                  <BuyerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/group-orders"
              element={
                <ProtectedRoute allowedRoles={['buyer', 'supplier', 'admin']}>
                  <GroupPurchasesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/orders"
              element={
                <ProtectedRoute allowedRoles={['buyer', 'admin']}>
                  <OrdersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/orders/:id"
              element={
                <ProtectedRoute allowedRoles={['buyer', 'supplier', 'admin']}>
                  <OrderDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/messages"
              element={
                <ProtectedRoute>
                  <MessagesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reviews"
              element={
                <ProtectedRoute>
                  <ReviewsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Supplier routes */}
            <Route
              path="/supplier/dashboard"
              element={
                <ProtectedRoute allowedRoles={['supplier', 'admin']}>
                  <SupplierDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/supplier/products"
              element={
                <ProtectedRoute allowedRoles={['supplier', 'admin']}>
                  <SupplierProductsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/supplier/opportunities"
              element={
                <ProtectedRoute allowedRoles={['supplier', 'admin']}>
                  <SupplierOpportunitiesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/supplier/bids"
              element={
                <ProtectedRoute allowedRoles={['supplier', 'admin']}>
                  <SupplierBidsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/supplier/orders"
              element={
                <ProtectedRoute allowedRoles={['supplier', 'admin']}>
                  <SupplierOrdersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/supplier/analytics"
              element={
                <ProtectedRoute allowedRoles={['supplier', 'admin']}>
                  <SupplierAnalyticsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/supplier/messages"
              element={
                <ProtectedRoute allowedRoles={['supplier', 'admin']}>
                  <MessagesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/supplier/profile"
              element={
                <ProtectedRoute allowedRoles={['supplier', 'admin']}>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Admin routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminUsersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/suppliers"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminSuppliersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/products"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminProductsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/group-orders"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminGroupOrdersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/orders"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminOrdersPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
