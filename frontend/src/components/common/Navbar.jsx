// frontend/src/components/common/Navbar.jsx
import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useSocket } from '../../context/SocketContext';
import notificationService from '../../services/notificationService';
import Monogram from './Monogram';
import './Navbar.css';

const IconSearch = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
  </svg>
);
const IconPin = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
    <path d="M12 21s-7-6.1-7-11a7 7 0 1 1 14 0c0 4.9-7 11-7 11z" /><circle cx="12" cy="10" r="2.6" />
  </svg>
);
const IconHeart = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
    <path d="M12 20s-7.5-4.9-9.5-9A5.6 5.6 0 0 1 12 6.2 5.6 5.6 0 0 1 21.5 11c-2 4.1-9.5 9-9.5 9z" />
  </svg>
);
const IconBag = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
    <path d="M6 8h12l-1.2 12H7.2L6 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </svg>
);
const IconBell = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8" />
    <path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" />
  </svg>
);
const IconChevron = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const Navbar = () => {
  const { cartCount } = useCart();
  const { isAuthenticated, user, logout } = useAuth();
  const { count: wishCount } = useWishlist();
  const socket = useSocket();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [bizOpen, setBizOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [notes, setNotes] = useState([]);
  const [unread, setUnread] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) { setNotes([]); setUnread(0); return; }
    notificationService
      .list()
      .then((d) => { setNotes(d.data.notifications.slice(0, 8)); setUnread(d.data.unread); })
      .catch(() => {});
  }, [isAuthenticated]);

  useEffect(() => {
    if (!socket) return undefined;
    const onNote = (n) => {
      setNotes((prev) => [n, ...prev].slice(0, 8));
      setUnread((u) => u + 1);
    };
    socket.on('notification', onNote);
    return () => socket.off('notification', onNote);
  }, [socket]);

  const markAll = async () => {
    try {
      await notificationService.markAllRead();
      setUnread(0);
      setNotes((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) { /* ignore */ }
  };

  const submitSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/shop?search=${encodeURIComponent(search.trim())}`);
  };

  const roleHome =
    user?.role === 'shop_owner' ? '/dashboard/shop' :
    user?.role === 'admin' ? '/dashboard/admin' :
    user?.role === 'delivery_employee' ? '/dashboard/courier' : '/orders';

  return (
    <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <Monogram className="brand-mark" />
          <span className="brand-text">
            <strong>ABAY GEBEYA</strong>
            <small>Shop • Manage • Grow</small>
          </span>
        </Link>

        <nav className="navbar-links">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/shop">Shop <span className="nav-chev">▾</span></NavLink>
          <NavLink to="/stores">Stores</NavLink>
          <div
            className="nav-dropdown"
            onMouseEnter={() => setBizOpen(true)}
            onMouseLeave={() => setBizOpen(false)}
          >
            <button className="nav-dropdown-toggle">For Businesses <span className="nav-chev">▾</span></button>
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
          <span className="search-icon"><IconSearch /></span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products, shops..."
          />
        </form>

        <div className="navbar-actions">
          <button className="loc-pill" title="ABAY GEBEYA serves Bahir Dar city only">
            <span className="loc-pin"><IconPin /></span> Bahir Dar <span className="chev"><IconChevron /></span>
          </button>

          <span className="nav-divider" aria-hidden="true"></span>

          {isAuthenticated && (
            <div
              className="nav-dropdown"
              onMouseEnter={() => setNotesOpen(true)}
              onMouseLeave={() => setNotesOpen(false)}
            >
              <button className="icon-btn" title="Notifications">
                <IconBell />
                {unread > 0 && <span className="bell-badge">{unread}</span>}
              </button>
              {notesOpen && (
                <div className="nav-dropdown-menu right notif-menu">
                  <div className="notif-head">
                    <span>Notifications</span>
                    <button onClick={markAll}>Mark all read</button>
                  </div>
                  <div className="notif-list">
                    {notes.length === 0 ? (
                      <p className="notif-empty">No notifications yet.</p>
                    ) : (
                      notes.map((n) => (
                        <div key={n._id} className={`notif-item ${n.isRead ? '' : 'unread'}`}>
                          <span className="notif-title">{n.title}</span>
                          <span className="notif-msg">{n.message}</span>
                          <span className="notif-time">{new Date(n.createdAt).toLocaleString()}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <Link to="/wishlist" className="icon-btn" title="Wishlist">
            <IconHeart />
            {wishCount > 0 && <span className="wish-badge">{wishCount}</span>}
          </Link>

          <Link to="/cart" className="icon-btn cart-btn">
            <IconBag />
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>

          {isAuthenticated ? (
            <div
              className="nav-dropdown"
              onMouseEnter={() => setUserOpen(true)}
              onMouseLeave={() => setUserOpen(false)}
            >
              <button className="avatar-wrap">
                <span className="avatar-btn">{user?.name?.charAt(0)?.toUpperCase()}</span>
                <span className="chev"><IconChevron /></span>
              </button>
              {userOpen && (
                <div className="nav-dropdown-menu right">
                  <span className="menu-label">
                    {user?.name} · {(user?.role || '').replace('_', ' ')}
                  </span>
                  <Link to={roleHome}>My Dashboard</Link>
                  <Link to="/orders">My Orders</Link>
                  <Link to="/wishlist">My Wishlist</Link>
                  {user?.role === 'shop_owner' && (
                    <>
                      <Link to="/dashboard/shop/finance">Finance & Reports</Link>
                      <Link to="/dashboard/shop/ai">AI Assistant</Link>
                    </>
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