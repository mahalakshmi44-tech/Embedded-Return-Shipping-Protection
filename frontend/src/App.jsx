import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { ProtectedRoute } from './routes/ProtectedRoute';
import HomePage from './pages/HomePage';
import ProductListPage from './pages/ProductListPage';
import ProductDetailPage from './pages/ProductDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminLoginPage from './pages/AdminLoginPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import MyOrdersPage from './pages/MyOrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import SubmitClaimPage from './pages/SubmitClaimPage';
import MyClaimsPage from './pages/MyClaimsPage';
import ClaimDetailPage from './pages/ClaimDetailPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminOrderDetailPage from './pages/admin/AdminOrderDetailPage';
import AdminProtectionsPage from './pages/admin/AdminProtectionsPage';
import AdminClaimsPage from './pages/admin/AdminClaimsPage';
import AdminClaimDetailPage from './pages/admin/AdminClaimDetailPage';
import AdminConfigPage from './pages/admin/AdminConfigPage';
import AdminIntegrationPage from './pages/admin/AdminIntegrationPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div className="app-shell">
            <Navbar />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/products" element={<ProductListPage />} />
                <Route path="/products/:id" element={<ProductDetailPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/cart" element={<CartPage />} />

                {/* Customer Protected Routes */}
                <Route
                  path="/checkout"
                  element={
                    <ProtectedRoute requiredRole="CUSTOMER">
                      <CheckoutPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/orders"
                  element={
                    <ProtectedRoute requiredRole="CUSTOMER">
                      <MyOrdersPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/orders/:id"
                  element={
                    <ProtectedRoute requiredRole="CUSTOMER">
                      <OrderDetailPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/orders/:id/confirmation"
                  element={
                    <ProtectedRoute requiredRole="CUSTOMER">
                      <OrderConfirmationPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/orders/:orderId/claim"
                  element={
                    <ProtectedRoute requiredRole="CUSTOMER">
                      <SubmitClaimPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/claims"
                  element={
                    <ProtectedRoute requiredRole="CUSTOMER">
                      <MyClaimsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/claims/new"
                  element={
                    <ProtectedRoute requiredRole="CUSTOMER">
                      <SubmitClaimPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/claims/:id"
                  element={
                    <ProtectedRoute requiredRole="CUSTOMER">
                      <ClaimDetailPage />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Workspace Routes */}
                <Route
                  path="/admin/dashboard"
                  element={
                    <ProtectedRoute requiredRole="ADMIN">
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/products"
                  element={
                    <ProtectedRoute requiredRole="ADMIN">
                      <AdminProductsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/orders"
                  element={
                    <ProtectedRoute requiredRole="ADMIN">
                      <AdminOrdersPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/orders/:id"
                  element={
                    <ProtectedRoute requiredRole="ADMIN">
                      <AdminOrderDetailPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/protections"
                  element={
                    <ProtectedRoute requiredRole="ADMIN">
                      <AdminProtectionsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/claims"
                  element={
                    <ProtectedRoute requiredRole="ADMIN">
                      <AdminClaimsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/claims/:id"
                  element={
                    <ProtectedRoute requiredRole="ADMIN">
                      <AdminClaimDetailPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/configuration"
                  element={
                    <ProtectedRoute requiredRole="ADMIN">
                      <AdminConfigPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/integration"
                  element={
                    <ProtectedRoute requiredRole="ADMIN">
                      <AdminIntegrationPage />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
