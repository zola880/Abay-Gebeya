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

const Hero = () => {
  return (
    <section className="hero-section">
      {/* Photographic-style city panel (pure CSS + SVG, offline safe) */}
      <div className="hero-photo">
        <svg className="photo-birds" viewBox="0 0 140 44" fill="none" stroke="#5A675A" strokeWidth="2.2" strokeLinecap="round">
          <path d="M10 16q5.5-6.5 11 0q5.5-6.5 11 0" />
          <path d="M62 9q4.5-5.5 9 0q4.5-5.5 9 0" />
          <path d="M104 20q4.5-5.5 9 0q4.5-5.5 9 0" />
        </svg>
        <svg className="photo-skyline" viewBox="0 0 600 150" preserveAspectRatio="none">
          <path fill="rgba(74,92,74,0.35)" d="M0 150V104h36V78h22v26h30V60h26v44h24V92h40v58z" />
          <path fill="rgba(52,68,52,0.55)" d="M282 150V50l9-34 9 34v100z M312 150V78h34v72z M354 150V56h18v94z M380 150V92h46v58z M434 150V70h24v80z M466 150V98h54v52z M526 150V80h30v70z M562 150V104h38v46z" />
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
              <span className="av av-1"></span>
              <span className="av av-2"></span>
              <span className="av av-3"></span>
              <span className="av av-4"></span>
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
            <span className="fc-tile">👟</span>
            <div className="fc-info">
              <span className="fc-store"><StoreIcon /> Fashion Hub</span>
              <small><i className="star">★</i> 4.8 <i className="cnt">(2.1k)</i></small>
            </div>
          </div>

          <div className="float-card fc-2">
            <span className="fc-tile">🎧</span>
            <div className="fc-info">
              <span className="fc-store"><StoreIcon /> Tech World</span>
              <small><i className="star">★</i> 4.7 <i className="cnt">(1.5k)</i></small>
            </div>
          </div>

          <div className="float-card fc-3">
            <span className="fc-tile">👜</span>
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