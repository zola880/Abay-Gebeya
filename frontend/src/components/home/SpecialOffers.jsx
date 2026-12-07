// frontend/src/components/home/SpecialOffers.jsx
import { Link } from 'react-router-dom';
import './SpecialOffers.css';

const SpecialOffers = () => {
  return (
    <section className="offers-section">
      <div className="container">
        <div className="offers-banner">
          <div className="offers-text">
            <span className="offers-script">Grow with us</span>
            <h2>Own a shop in Bahir Dar?</h2>
            <p>
              Join ABAY GEBEYA today — get your own storefront, order management,
              delivery network and business insights in one place.
            </p>
          </div>
          <Link to="/register" className="offers-btn">Open Your Shop Today →</Link>
        </div>
      </div>
    </section>
  );
};

export default SpecialOffers;