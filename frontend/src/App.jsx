// frontend/src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/common/Navbar';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Home from './pages/Home';
import ShopList from './pages/shop/ShopList';
import ShopDetail from './pages/shop/ShopDetail';
import Stores from './pages/shop/Stores';
import ProductDetail from './pages/product/ProductDetail';
import CartPage from './pages/cart/CartPage';
import Wishlist from './pages/Wishlist';
import CheckoutPage from './pages/checkout/CheckoutPage';
import PaymentResult from './pages/checkout/PaymentResult';
import OrderHistory from './pages/orders/OrderHistory';

import ShopDashboard from './dashboard/shop/ShopDashboard';
import ShopProducts from './dashboard/shop/ShopProducts';
import ShopOrders from './dashboard/shop/ShopOrders';
import ShopDelivery from './dashboard/shop/ShopDelivery';
import ShopFinance from './dashboard/shop/ShopFinance';
import ShopAI from './dashboard/shop/ShopAI';

import CourierDashboard from './dashboard/delivery/CourierDashboard';

import AdminDashboard from './dashboard/admin/AdminDashboard';
import AdminDeliveries from './dashboard/admin/AdminDeliveries';

import { useAuth } from './context/AuthContext';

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
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/shop" element={<ShopList />} />
        <Route path="/shop/:id" element={<ShopDetail />} />
        <Route path="/stores" element={<Stores />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<CartPage />} />

        {/* Any logged-in user */}
        <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path="/payment/result" element={<ProtectedRoute><PaymentResult /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><OrderHistory /></ProtectedRoute>} />

        {/* Shop Owner */}
        <Route path="/dashboard/shop" element={<ProtectedRoute allowedRoles={['shop_owner']}><ShopDashboard /></ProtectedRoute>} />
        <Route path="/dashboard/shop/products" element={<ProtectedRoute allowedRoles={['shop_owner']}><ShopProducts /></ProtectedRoute>} />
        <Route path="/dashboard/shop/orders" element={<ProtectedRoute allowedRoles={['shop_owner']}><ShopOrders /></ProtectedRoute>} />
        <Route path="/dashboard/shop/delivery" element={<ProtectedRoute allowedRoles={['shop_owner']}><ShopDelivery /></ProtectedRoute>} />
        <Route path="/dashboard/shop/finance" element={<ProtectedRoute allowedRoles={['shop_owner']}><ShopFinance /></ProtectedRoute>} />
        <Route path="/dashboard/shop/ai" element={<ProtectedRoute allowedRoles={['shop_owner']}><ShopAI /></ProtectedRoute>} />

        {/* Delivery Employee */}
        <Route path="/dashboard/courier" element={<ProtectedRoute allowedRoles={['delivery_employee']}><CourierDashboard /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="/dashboard/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/dashboard/admin/deliveries" element={<ProtectedRoute allowedRoles={['admin']}><AdminDeliveries /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;