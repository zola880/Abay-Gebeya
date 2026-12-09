// frontend/src/components/home/Hero.jsx
import { Link } from 'react-router-dom';
import Monogram from '../common/Monogram';
import './Hero.css';

const StoreIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 10 5.5 5h13L20 10" />
    <path d="M4 10a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0" />
    <path d="M6 12.5V19h12v-6.5" />
    <path d="M10 19v-4h4v4" />
  </svg>
);

const hideOnError = (e) => { e.target.style.display = 'none'; };

const Hero = () => {
  return (
    <section className="hero-section">
      {/* Photographic panel (real photo, feathered into the cream) */}
      <div className="hero-photo">
        <svg className="photo-birds" viewBox="0 0 140 44" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round">
          <path d="M10 16q5.5-6.5 11 0q5.5-6.5 11 0" />
          <path d="M62 9q4.5-5.5 9 0q4.5-5.5 9 0" />
          <path d="M104 20q4.5-5.5 9 0q4.5-5.5 9 0" />
        </svg>
        <div className="photo-script">
          <span>Support<br />Local Business</span>
          <svg viewBox="0 0 220 24" fill="none" stroke="var(--color-accent-gold)" strokeWidth="4.5" strokeLinecap="round">
            <path d="M6 14c60 9 140 8 208-5" />
          </svg>
        </div>
      </div>

      <div className="container hero-container">
        <div className="hero-content">
          <span className="hero-badge">
            <span className="badge-dot"></span> Ethiopia's Smart Marketplace
          </span>

          <h1 className="hero-title">ABAY GEBEYA</h1>
          <p className="hero-tagline">
            Shop Smarter. Live <span className="gold">Better.</span>
          </p>

          <p className="hero-description">
            Discover products from multiple local shops, manage your
            business, and enjoy fast delivery — all in one place.
          </p>

          <div className="hero-actions">
            <Link to="/shop" className="hero-btn-dark">Start Shopping <span className="arr">→</span></Link>
            <Link to="/stores" className="hero-btn-outline"><StoreIcon /> Explore Shops</Link>
          </div>

          <div className="hero-stats">
            <div className="stat-avatars">
              <span className="av"><img src="/images/avatar-1.jpg" alt="" onError={hideOnError} /><i className="av-fb av-1"></i></span>
              <span className="av"><img src="/images/avatar-2.jpg" alt="" onError={hideOnError} /><i className="av-fb av-2"></i></span>
              <span className="av"><img src="/images/avatar-3.jpg" alt="" onError={hideOnError} /><i className="av-fb av-3"></i></span>
              <span className="av"><img src="/images/avatar-4.jpg" alt="" onError={hideOnError} /><i className="av-fb av-4"></i></span>
            </div>
            <div className="stat-text">
              <strong>10K+ Happy Customers</strong>
              <small>Across Bahir Dar</small>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-circle"></div>

          <div className="bag-card">
            <Monogram className="bag-monogram" />
            <span className="bag-name">ABAY <em>GEBEYA</em></span>
          </div>

          <div className="float-card fc-1">
            <span className="fc-tile"><img src="/images/fc-sneaker.jpg" alt="" onError={hideOnError} />👟</span>
            <div className="fc-info">
              <span className="fc-store"><StoreIcon /> Fashion Hub</span>
              <small><i className="star">★</i> 4.8 <i className="cnt">(2.1k)</i></small>
            </div>
          </div>

          <div className="float-card fc-2">
            <span className="fc-tile"><img src="/images/fc-headphones.jpg" alt="" onError={hideOnError} />🎧</span>
            <div className="fc-info">
              <span className="fc-store"><StoreIcon /> Tech World</span>
              <small><i className="star">★</i> 4.7 <i className="cnt">(1.5k)</i></small>
            </div>
          </div>

          <div className="float-card fc-3">
            <span className="fc-tile"><img src="/images/fc-bag.jpg" alt="" onError={hideOnError} />👜</span>
            <div className="fc-info">
              <span className="fc-store"><StoreIcon /> Style Corner</span>
              <small><i className="star">★</i> 4.9 <i className="cnt">(980)</i></small>
            </div>
          </div>

          <div className="hero-dots">
            <span className="dot active"></span>
            <span className="dot"></span>
            <span className="dot"></span>
            <span className="dot"></span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;