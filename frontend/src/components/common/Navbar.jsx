// frontend/src/components/common/Navbar.jsx
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { cartCount } = useCart();
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">ABAY GEBEYA</Link>

        <div className="navbar-links">
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>

          {isAuthenticated && user?.role === 'customer' && (
            <Link to="/orders">My Orders</Link>
          )}

          {isAuthenticated && user?.role === 'shop_owner' && (
            <>
              <Link to="/dashboard/shop">Dashboard</Link>
              <Link to="/dashboard/shop/products">Products</Link>
              <Link to="/dashboard/shop/orders">Orders</Link>
              <Link to="/dashboard/shop/delivery">Delivery</Link>
            </>
          )}

          {isAuthenticated && user?.role === 'delivery_employee' && (
            <Link to="/dashboard/courier">My Deliveries</Link>
          )}

          {isAuthenticated && user?.role === 'admin' && (
            <>
              <Link to="/dashboard/admin">Admin</Link>
              <Link to="/dashboard/admin/deliveries">Deliveries</Link>
            </>
          )}
        </div>

        <div className="navbar-actions">
          <Link to="/cart" className="cart-icon">
            🛒
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>

          {isAuthenticated ? (
            <div className="user-menu">
              <span className="user-name">{user?.name}</span>
              <button onClick={handleLogout} className="logout-btn">Logout</button>
            </div>
          ) : (
            <Link to="/login" className="login-btn">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;