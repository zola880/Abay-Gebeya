// frontend/src/components/home/SpecialOffers.jsx
import { Link } from 'react-router-dom';
import './SpecialOffers.css';

const OFFERS = [
  {
    tag: 'Limited time',
    title: 'Fashion Week Sale',
    text: 'Up to 20% off selected styles at Royal Fashion — this week only in Bahir Dar.',
    cta: 'Shop Fashion',
    img: '/images/cat-fashion.jpg',
    to: '/shop',
  },
  {
    tag: 'Bundle deal',
    title: 'Tech Bundle Days',
    text: 'Free city delivery on electronics orders above ETB 5,000 at Tech World.',
    cta: 'Shop Electronics',
    img: '/images/cat-electronics.jpg',
    to: '/shop',
  },
  {
    tag: 'New arrivals',
    title: 'Beauty Glow Kit',
    text: 'Build your routine: skincare sets and serums now in stock at Beauty Zone.',
    cta: 'Shop Beauty',
    img: '/images/cat-beauty.jpg',
    to: '/shop',
  },
];

const hideOnError = (e) => { e.target.style.display = 'none'; };

const SpecialOffers = () => {
  return (
    <section className="offers-section">
      <div className="container">
        <div className="offers-head">
          <div>
            <h2>Special Offers</h2>
            <p>Hand-picked deals from Bahir Dar shops this week</p>
          </div>
          <Link to="/shop" className="offers-viewall">View All Deals →</Link>
        </div>

        <div className="offers-grid">
          {OFFERS.map((offer) => (
            <Link to={offer.to} key={offer.title} className="offer-card">
              <div className="offer-media">
                <img src={offer.img} alt={offer.title} onError={hideOnError} />
                <span className="offer-tag">{offer.tag}</span>
              </div>
              <div className="offer-body">
                <h3>{offer.title}</h3>
                <p>{offer.text}</p>
                <span className="offer-cta">{offer.cta} →</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SpecialOffers;