// frontend/src/components/home/Hero.jsx
import { Link } from 'react-router-dom';
import Button from '../common/Button';
import './Hero.css';

const Hero = () => {
  return (
    <section className="hero-section">
      <div className="hero-container">
        <div className="hero-content">
          <span className="hero-badge">Ethiopia's Smart Marketplace</span>
          <h1 className="hero-title">
            ABAY GEBEYA <br />
            <span className="hero-subtitle">Shop Smarter. Live <span className="text-gold">Better.</span></span>
          </h1>
          <p className="hero-description">
            Discover products from multiple local shops in Bahir Dar, manage your business, 
            and enjoy fast delivery — all in one place.
          </p>
          <div className="hero-actions">
            <Link to="/shop">
              <Button variant="primary" size="lg">Start Shopping →</Button>
            </Link>
            <Link to="/register">
              <Button variant="secondary" size="lg">Explore Shops</Button>
            </Link>
          </div>
          <div className="hero-stats">
            <div className="stat-avatars">
              {/* Placeholder avatars */}
              <div className="avatar"></div><div className="avatar"></div><div className="avatar"></div>
            </div>
            <span>10K+ Happy Customers in Bahir Dar</span>
          </div>
        </div>
        <div className="hero-image">
          {/* Placeholder for the woman with phone image */}
          <div className="hero-placeholder">
            <span>Marketplace Visual</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;