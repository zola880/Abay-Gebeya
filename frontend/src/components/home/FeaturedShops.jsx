// frontend/src/components/home/FeaturedShops.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import shopService from '../../services/shopService';
import './FeaturedShops.css';

const CATEGORY_EMOJI = {
  'Fashion & Apparel': '👕',
  Electronics: '📱',
  'Home & Living': '🛋️',
  'Beauty & Personal Care': '💄',
  'Sports & Outdoors': '⚽',
  Groceries: '🛒',
  'Books & Media': '📚',
  Automotive: '🚗',
};

const FeaturedShops = () => {
  const [shops, setShops] = useState([]);

  useEffect(() => {
    shopService
      .getApprovedShops()
      .then((d) => setShops(d.data.shops.slice(0, 4)))
      .catch(() => {});
  }, []);

  if (shops.length === 0) return null;

  return (
    <section className="featured-shops">
      <div className="container">
        <div className="section-head">
          <div>
            <h2>Featured Shops</h2>
            <p>Top-rated local businesses in Bahir Dar</p>
          </div>
          <Link to="/stores" className="view-all">View All Shops →</Link>
        </div>

        <div className="featured-grid">
          {shops.map((shop, i) => (
            <Link to={`/shop/${shop._id}`} key={shop._id} className="featured-card">
              <div className={`featured-cover cover-${i % 4}`}>
                <span className="cover-emoji">{CATEGORY_EMOJI[shop.category] || '🏪'}</span>
                <span className="featured-logo">{shop.name.charAt(0).toUpperCase()}</span>
              </div>
              <div className="featured-body">
                <div className="featured-info">
                  <h4>{shop.name}</h4>
                  <div className="featured-rating">
                    ★ {shop.rating || 'New'}
                    <span className="muted"> · {shop.productCount || 0} products</span>
                  </div>
                </div>
                <span className="featured-arrow">→</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedShops;