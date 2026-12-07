// frontend/src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/common/Navbar';

// Auth & Public Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Home from './pages/Home';
import ShopList from './pages/shop/ShopList';
import ShopDetail from './pages/shop/ShopDetail';
import ProductDetail from './pages/product/ProductDetail';
import CartPage from './pages/cart/CartPage';

// Customer Pages
import CheckoutPage from './pages/checkout/CheckoutPage';
import PaymentResult from './pages/checkout/PaymentResult';
import OrderHistory from './pages/orders/OrderHistory';

// Shop Owner Dashboards
import ShopDashboard from './dashboard/shop/ShopDashboard';
import ShopProducts from './dashboard/shop/ShopProducts';
import ShopOrders from './dashboard/shop/ShopOrders';
import ShopDelivery from './dashboard/shop/ShopDelivery';

// Delivery Employee Dashboard
import CourierDashboard from './dashboard/delivery/CourierDashboard';

// Admin Dashboards
import AdminDashboard from './dashboard/admin/AdminDashboard';
import AdminDeliveries from './dashboard/admin/AdminDeliveries';

import { useAuth } from './context/AuthContext';

// Protected Route Wrapper
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return <div style={{ padding: '2rem' }}>Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <div style={{ padding: '2rem', color: 'red' }}>Access Denied</div>;
  }
  return children;
};

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/shop" element={<ShopList />} />
        <Route path="/shop/:id" element={<ShopDetail />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<CartPage />} />

        {/* Any Logged-in User (Customer, Shop Owner, etc.) */}
        <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path="/payment/result" element={<ProtectedRoute><PaymentResult /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><OrderHistory /></ProtectedRoute>} />

        {/* Shop Owner Routes */}
        <Route path="/dashboard/shop" element={<ProtectedRoute allowedRoles={['shop_owner']}><ShopDashboard /></ProtectedRoute>} />
        <Route path="/dashboard/shop/products" element={<ProtectedRoute allowedRoles={['shop_owner']}><ShopProducts /></ProtectedRoute>} />
        <Route path="/dashboard/shop/orders" element={<ProtectedRoute allowedRoles={['shop_owner']}><ShopOrders /></ProtectedRoute>} />
        <Route path="/dashboard/shop/delivery" element={<ProtectedRoute allowedRoles={['shop_owner']}><ShopDelivery /></ProtectedRoute>} />

        {/* Delivery Employee Routes */}
        <Route path="/dashboard/courier" element={<ProtectedRoute allowedRoles={['delivery_employee']}><CourierDashboard /></ProtectedRoute>} />

        {/* Admin Routes */}
        <Route path="/dashboard/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/dashboard/admin/deliveries" element={<ProtectedRoute allowedRoles={['admin']}><AdminDeliveries /></ProtectedRoute>} />

        {/* Catch-all 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;