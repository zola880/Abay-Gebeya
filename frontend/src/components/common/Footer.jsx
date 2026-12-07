// frontend/src/components/common/Footer.jsx
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer" id="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <div className="footer-logo">
            <span className="brand-mark">AG</span>
            <strong>ABAY GEBEYA</strong>
          </div>
          <p>
            The intelligent multi-vendor marketplace and SME business platform
            of Bahir Dar city. Shop. Manage. Grow.
          </p>
          <span className="footer-scope">📍 Serving Bahir Dar city only</span>
        </div>

        <div className="footer-col">
          <h5>Marketplace</h5>
          <Link to="/shop">Browse Products</Link>
          <Link to="/stores">All Stores</Link>
          <Link to="/cart">My Cart</Link>
          <Link to="/orders">My Orders</Link>
        </div>

        <div className="footer-col">
          <h5>For Business</h5>
          <Link to="/register">Open a Shop</Link>
          <Link to="/dashboard/shop">Shop Owner Dashboard</Link>
          <Link to="/dashboard/courier">Courier Dashboard</Link>
          <Link to="/dashboard/admin">Administration</Link>
        </div>

        <div className="footer-col">
          <h5>Support</h5>
          <a href="/#benefits">About ABAY GEBEYA</a>
          <a href="mailto:hello@abaygebeya.et">hello@abaygebeya.et</a>
          <a href="tel:+251911000000">+251 911 00 00 00</a>
          <span className="footer-note">Bahir Dar, Ethiopia</span>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>© 2026 ABAY GEBEYA. All rights reserved.</span>
          <span className="footer-tag">Shop • Manage • Grow</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;