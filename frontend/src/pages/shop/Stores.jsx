// frontend/src/pages/shop/Stores.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import shopService from '../../services/shopService';
import Footer from '../../components/common/Footer';
import './Stores.css';

const Stores = () => {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    shopService
      .getApprovedShops()
      .then((d) => setShops(d.data.shops))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="stores-page">
        <div className="container">
          <header className="stores-head">
            <h1>Stores of Bahir Dar</h1>
            <p>Every shop below is verified and approved by ABAY GEBEYA.</p>
          </header>

          {loading ? (
            <p className="text-muted">Loading stores...</p>
          ) : shops.length === 0 ? (
            <div className="stores-empty">
              <h3>No approved stores yet</h3>
              <p className="text-muted">Be the first — open your shop on ABAY GEBEYA.</p>
              <Link to="/register" className="stores-cta">Open a Shop</Link>
            </div>
          ) : (
            <div className="stores-grid">
              {shops.map((shop) => (
                <Link to={`/shop/${shop._id}`} key={shop._id} className="store-card">
                  <span className="store-logo">{shop.name.charAt(0).toUpperCase()}</span>
                  <div className="store-info">
                    <h4>{shop.name}</h4>
                    <span className="store-cat">{shop.category}</span>
                    <p>{shop.description?.substring(0, 90)}...</p>
                    <div className="store-meta">
                      <span>★ {shop.rating || 'New'}</span>
                      <span>{shop.productCount || 0} products</span>
                    </div>
                  </div>
                  <span className="store-arrow">→</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Stores;