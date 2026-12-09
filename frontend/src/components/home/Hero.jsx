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
        <span className="photo-sun"></span>
        <svg className="photo-birds" viewBox="0 0 140 44" fill="none" stroke="#66755F" strokeWidth="2.2" strokeLinecap="round">
          <path d="M10 16q5.5-6.5 11 0q5.5-6.5 11 0" />
          <path d="M62 9q4.5-5.5 9 0q4.5-5.5 9 0" />
          <path d="M104 20q4.5-5.5 9 0q4.5-5.5 9 0" />
        </svg>
        <svg className="photo-skyline" viewBox="0 0 600 150" preserveAspectRatio="none">
          {/* distant low town */}
          <path fill="rgba(88,102,84,0.28)" d="M0 150v-34h28v-14h20v14h26v-22h24v22h30v-10h34v10h28v-26h22v26h40v-12h30v12h36v44z" />
          {/* nearer buildings */}
          <path fill="rgba(64,78,60,0.40)" d="M330 150v-40h26v40z M362 150v-56h16v56z M384 150v-30h30v30z M420 150v-48h20v48z M446 150v-26h34v26z M486 150v-42h24v42z M516 150v-20h40v20z M562 150v-34h38v34z" />
          {/* monument silhouette */}
          <path fill="rgba(48,60,44,0.45)" d="M296 150V64l7-26 7 26v86z" />
          {/* lake band */}
          <rect x="0" y="140" width="600" height="10" fill="rgba(158,184,200,0.45)" />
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