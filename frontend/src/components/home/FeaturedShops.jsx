// frontend/src/components/home/FeaturedShops.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import shopService from '../../services/shopService';
import './FeaturedShops.css';

const CATEGORY_EMOJI = {
  'Fashion & Apparel': '👕', Electronics: '📱', 'Home & Living': '🛋️',
  'Beauty & Personal Care': '💄', 'Sports & Outdoors': '⚽', Groceries: '🛒',
  'Books & Media': '📚', Automotive: '🚗', 'Health & Wellness': '🧴',
};

const COVERS = ['/images/shop-1.jpg', '/images/shop-2.jpg', '/images/shop-3.jpg', '/images/shop-4.jpg'];
const hideOnError = (e) => { e.target.style.display = 'none'; };

const CityArt = () => (
  <svg className="featured-art" viewBox="0 0 320 130" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
    <path d="M8 120h304" />
    <path d="M28 120V78a22 22 0 0 1 44 0v42M92 120V78a22 22 0 0 1 44 0v42M156 120V78a22 22 0 0 1 44 0v42" />
    <path d="M240 120V46l12-32 12 32v74" />
    <path d="M252 60v60M240 84h24" />
  </svg>
);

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
      <CityArt />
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
                <img className="cover-img" src={COVERS[i % 4]} alt={shop.name} onError={hideOnError} />
                <span className="featured-logo">{shop.logo || shop.name.charAt(0).toUpperCase()}</span>
              </div>
              <div className="featured-body">
                <div className="featured-info">
                  <h4>{shop.name}</h4>
                  <div className="featured-rating">
                    <span className="star">★</span> {shop.rating || 'New'}
                    <span className="muted">· {shop.productCount || 0} products</span>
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