// frontend/src/components/home/FeaturedShops.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import shopService from '../../services/shopService';
import './FeaturedShops.css';

const COVERS = ['/images/shop-1.jpg', '/images/shop-2.jpg', '/images/shop-3.jpg', '/images/shop-4.jpg'];
const hideOnError = (e) => { e.target.style.display = 'none'; };

/* Reference-accurate logo medallions per shop */
const CrownGlyph = () => (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M3 9l4 3 5-6 5 6 4-3-1.5 9h-15L3 9z" />
    <rect x="4.5" y="19" width="15" height="2" rx="1" />
  </svg>
);
const HouseGlyph = () => (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3l9-8z" />
  </svg>
);
const LotusGlyph = () => (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 4c2.2 2.7 3.3 5 3.3 7a3.3 3.3 0 0 1-6.6 0C8.7 9 9.8 6.7 12 4z" />
    <path d="M5 9c2.8 1 4.6 2.8 5.4 5.4-2.8-.3-4.6-2-5.4-5.4z" />
    <path d="M19 9c-2.8 1-4.6 2.8-5.4 5.4 2.8-.3 4.6-2 5.4-5.4z" />
    <path d="M3.5 13.5c2.6 4 5.4 6 8.5 6s5.9-2 8.5-6c-2.3 1.3-4.6 1.9-6.9 1.9h-3.2c-2.3 0-4.6-.6-6.9-1.9z" />
  </svg>
);

const BADGES = {
  'Royal Fashion': { bg: '#0B0B0B', color: '#C9A227', Glyph: CrownGlyph },
  'Tech World':    { bg: '#0B0B0B', color: '#FFFFFF', text: 'T' },
  'Dream Home':    { bg: '#FFFFFF', color: '#161616', Glyph: HouseGlyph },
  'Beauty Zone':   { bg: '#FCEEF2', color: '#93304A', Glyph: LotusGlyph },
};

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
            <p>Top-rated local businesses</p>
          </div>
          <Link to="/stores" className="view-all">View All Shops →</Link>
        </div>

        <div className="featured-grid">
          {shops.map((shop, i) => {
            const badge = BADGES[shop.name];
            return (
              <Link to={`/shop/${shop._id}`} key={shop._id} className="featured-card">
                <div className={`featured-cover cover-${i % 4}`}>
                  <img className="cover-img" src={COVERS[i % 4]} alt={shop.name} onError={hideOnError} />
                  <span
                    className="featured-logo"
                    style={{ background: badge?.bg || '#0B0B0B', color: badge?.color || '#C9A227' }}
                  >
                    {badge?.Glyph ? <badge.Glyph /> : (badge?.text || shop.name.charAt(0).toUpperCase())}
                  </span>
                </div>
                <div className="featured-body">
                  <div className="featured-info">
                    <h4>{shop.name}</h4>
                    <div className="featured-rating">
                      <span className="star">★</span> {shop.rating || 'New'} <span className="star dim">★</span>
                    </div>
                  </div>
                  <span className="featured-arrow">→</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturedShops;