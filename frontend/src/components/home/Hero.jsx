// frontend/src/components/home/Hero.jsx
import { Link } from 'react-router-dom';
import './Hero.css';

const Hero = () => {
  return (
    <section className="hero-section">
      <div className="hero-container">
        <div className="hero-content">
          <span className="hero-badge">
            <span className="badge-dot"></span> Ethiopia's Smart Marketplace
          </span>

          <h1 className="hero-title">ABAY GEBEYA</h1>
          <p className="hero-tagline">
            Shop Smarter. Live <span className="gold">Better.</span>
          </p>

          <p className="hero-description">
            Discover products from multiple local shops, manage your business,
            and enjoy fast delivery — all in one place.
          </p>

          <div className="hero-actions">
            <Link to="/shop" className="hero-btn-dark">Start Shopping →</Link>
            <Link to="/stores" className="hero-btn-outline">🏪 Explore Shops</Link>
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

          <div className="visual-center">
            <div className="bag-card">
              <span className="bag-mark">AG</span>
              <span className="bag-name">ABAY <em>GEBEYA</em></span>
            </div>
          </div>

          <div className="float-card fc-1">
            <span className="fc-emoji">👟</span>
            <div className="fc-info">
              <strong>Fashion Hub</strong>
              <small>★ 4.8 (2.1k)</small>
            </div>
          </div>

          <div className="float-card fc-2">
            <span className="fc-emoji">🎧</span>
            <div className="fc-info">
              <strong>Tech World</strong>
              <small>★ 4.7 (1.5k)</small>
            </div>
          </div>

          <div className="float-card fc-3">
            <span className="fc-emoji">👜</span>
            <div className="fc-info">
              <strong>Style Corner</strong>
              <small>★ 4.9 (980)</small>
            </div>
          </div>

          <span className="hero-script">Support<br />Local Business</span>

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