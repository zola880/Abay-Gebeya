// frontend/src/components/home/FeaturedShops.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import shopService from '../../services/shopService';
import './FeaturedShops.css';

const COVERS = ['/images/shop-1.jpg', '/images/shop-2.jpg', '/images/shop-3.jpg', '/images/shop-4.jpg'];
const hideOnError = (e) => { e.currentTarget.style.display = 'none'; };

const CrownGlyph = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M3 9l4 3 5-6 5 6 4-3-1.5 9h-15L3 9z" />
    <rect x="4.5" y="19" width="15" height="2" rx="1" />
  </svg>
);
const HouseGlyph = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3l9-8z" />
  </svg>
);
const LotusGlyph = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 4c2.2 2.7 3.3 5 3.3 7a3.3 3.3 0 0 1-6.6 0C8.7 9 9.8 6.7 12 4z" />
    <path d="M5 9c2.8 1 4.6 2.8 5.4 5.4-2.8-.3-4.6-2-5.4-5.4z" />
    <path d="M19 9c-2.8 1-4.6 2.8-5.4 5.4 2.8-.3 4.6-2 5.4-5.4z" />
    <path d="M3.5 13.5c2.6 4 5.4 6 8.5 6s5.9-2 8.5-6c-2.3 1.3-4.6 1.9-6.9 1.9h-3.2c-2.3 0-4.6-.6-6.9-1.9z" />
  </svg>
);

const BADGES = {
  'Royal Fashion': { bg: '#141414', color: '#C9A227', Glyph: CrownGlyph },
  'Tech World':    { bg: '#141414', color: '#FFFFFF', text: 'T' },
  'Dream Home':    { bg: '#FFFFFF', color: '#161616', Glyph: HouseGlyph },
  'Beauty Zone':   { bg: '#FCEEF2', color: '#93304A', Glyph: LotusGlyph },
};

/* Line drawing of Bahir Dar: mountains, the Martyrs' Memorial tower, the Abay bridge and lake */
const CityArt = () => (
  <svg className="featured-art" viewBox="0 0 400 190" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {/* mountains */}
    <path d="M0 96 40 70l26 14 38-34 30 22 24-12 40 30" />
    <path d="M150 92l28-26 22 16 30-28 36 30" opacity=".7" />
    {/* memorial tower */}
    <path d="M300 150V70l6-26 6 26v80" />
    <path d="M306 44V22M302 30h8M292 150l8-30M320 150l-8-30M296 96h20M298 122h16" />
    {/* buildings */}
    <path d="M200 150v-26h18v26M222 150v-34h16v34M244 150v-20h14v20M262 150v-28h22v28" />
    <path d="M206 132h6M206 140h6M228 124h4M228 134h4M268 130h10" />
    {/* trees */}
    <path d="M336 150v-14m-8 4c0-10 16-10 16 0M352 150v-20m-9 6c0-14 18-14 18 0M372 150v-12m-7 3c0-9 14-9 14 0" />
    {/* bridge */}
    <path d="M0 150h190" />
    <path d="M0 132h190" />
    <path d="M10 150a18 18 0 0 1 36 0M56 150a18 18 0 0 1 36 0M102 150a18 18 0 0 1 36 0M148 150a18 18 0 0 1 36 0" />
    <path d="M28 132v-8M74 132v-8M120 132v-8M166 132v-8M20 124h160" />
    {/* water */}
    <path d="M0 162h400M30 174h120M190 174h160M80 184h200" opacity=".6" />
  </svg>
);

const FeaturedShops = () => {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    shopService
      .getApprovedShops()
      .then((d) => { if (alive) setShops((d?.data?.shops || []).slice(0, 4)); })
      .catch((err) => console.error('Failed to load shops:', err))
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  if (!loading && shops.length === 0) return null;

  return (
    <section className="featured-shops" aria-labelledby="featured-heading">
      <div className="container featured-layout">
        <div className="featured-intro">
          <h2 id="featured-heading">Featured Shops</h2>
          <p>Top-rated local businesses</p>
          <CityArt />
        </div>

        <div className="featured-main">
          <Link to="/stores" className="fs-view-all">View All Shops <span aria-hidden="true">→</span></Link>

          <div className="featured-grid">
            {loading
              ? Array.from({ length: 4 }, (_, i) => <div key={i} className="featured-card skeleton" aria-hidden="true" />)
              : shops.map((shop, i) => {
                  const badge = BADGES[shop.name];
                  const rating = shop.rating ? Number(shop.rating).toFixed(1) : 'New';
                  return (
                    <Link to={`/shop/${shop._id}`} key={shop._id} className="featured-card">
                      <img className="cover-img" src={shop.coverImage || COVERS[i % 4]} alt="" onError={hideOnError} />
                      <span
                        className="featured-logo"
                        style={{ background: badge?.bg || '#141414', color: badge?.color || '#C9A227' }}
                        aria-hidden="true"
                      >
                        {badge?.Glyph ? <badge.Glyph /> : (badge?.text || shop.name.charAt(0).toUpperCase())}
                      </span>
                      <div className="featured-body">
                        <div className="featured-info">
                          <h4>{shop.name}</h4>
                          <div className="featured-rating">
                            <span className="star" aria-hidden="true">★</span> {rating}
                            {shop.rating && <span className="star dim" aria-hidden="true">★</span>}
                          </div>
                        </div>
                        <span className="featured-arrow" aria-hidden="true">→</span>
                      </div>
                    </Link>
                  );
                })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturedShops;