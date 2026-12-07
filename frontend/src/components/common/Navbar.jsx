// frontend/src/components/common/Navbar.jsx
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { cartCount } = useCart();
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [bizOpen, setBizOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);

  const submitSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/shop?search=${encodeURIComponent(search.trim())}`);
  };

  const roleHome =
    user?.role === 'shop_owner' ? '/dashboard/shop' :
    user?.role === 'admin' ? '/dashboard/admin' :
    user?.role === 'delivery_employee' ? '/dashboard/courier' : '/orders';

  return (
    <header className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-mark">AG</span>
          <span className="brand-text">
            <strong>ABAY GEBEYA</strong>
            <small>Shop • Manage • Grow</small>
          </span>
        </Link>

        <nav className="navbar-links">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/stores">Stores</NavLink>
          <div
            className="nav-dropdown"
            onMouseEnter={() => setBizOpen(true)}
            onMouseLeave={() => setBizOpen(false)}
          >
            <button className="nav-dropdown-toggle">For Businesses ▾</button>
            {bizOpen && (
              <div className="nav-dropdown-menu">
                <Link to="/register">Open a Shop</Link>
                <Link to="/dashboard/shop">Shop Owner Dashboard</Link>
                <Link to="/dashboard/courier">Become a Courier</Link>
              </div>
            )}
          </div>
          <a href="/#benefits">About</a>
          <a href="/#footer">Contact</a>
        </nav>

        <form className="navbar-search" onSubmit={submitSearch}>
          <span className="search-icon">⌕</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products, shops..."
          />
        </form>

        <div className="navbar-actions">
          <button className="loc-pill" title="ABAY GEBEYA serves Bahir Dar city only">
            <span className="loc-pin">📍</span> Bahir Dar <span className="chev">▾</span>
          </button>

          <button className="icon-btn" title="Wishlist (coming soon)">♥</button>

          <Link to="/cart" className="icon-btn cart-btn">
            🛒
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>

          {isAuthenticated ? (
            <div
              className="nav-dropdown"
              onMouseEnter={() => setUserOpen(true)}
              onMouseLeave={() => setUserOpen(false)}
            >
              <button className="avatar-btn">
                {user?.name?.charAt(0)?.toUpperCase()}
              </button>
              {userOpen && (
                <div className="nav-dropdown-menu right">
                  <span className="menu-label">
                    {user?.name} · {(user?.role || '').replace('_', ' ')}
                  </span>
                  <Link to={roleHome}>My Dashboard</Link>
                  <Link to="/orders">My Orders</Link>
                  {user?.role === 'shop_owner' && (
                    <Link to="/dashboard/shop/finance">Finance & Reports</Link>
                  )}
                  <button className="menu-logout" onClick={() => { logout(); navigate('/'); }}>
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="login-pill">Login</Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;