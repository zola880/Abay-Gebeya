// frontend/src/components/home/SpecialOffers.jsx
import { Link } from 'react-router-dom';
import './SpecialOffers.css';

const OFFERS = [
  {
    tag: 'Limited time',
    title: 'Fashion Week Sale',
    text: 'Up to 20% off selected styles at Royal Fashion, this week only.',
    cta: 'Shop fashion',
    img: '/images/cat-fashion.jpg',
    to: '/shop?search=fashion',
    tone: 'sand',
  },
  {
    tag: 'Free delivery',
    title: 'Tech Bundle Days',
    text: 'Free city delivery on electronics orders above ETB 5,000 at Tech World.',
    cta: 'Shop electronics',
    img: '/images/cat-electronics.jpg',
    to: '/shop?search=electronics',
    tone: 'dark',
  },
  {
    tag: 'New arrivals',
    title: 'Beauty Glow Kit',
    text: 'Skincare sets and serums now in stock at Beauty Zone.',
    cta: 'Shop beauty',
    img: '/images/cat-beauty.jpg',
    to: '/shop?search=beauty',
    tone: 'blush',
  },
];

const hideOnError = (e) => { e.currentTarget.style.display = 'none'; };

const SpecialOffers = () => (
  <section className="offers-section" aria-labelledby="offers-heading">
    <div className="container">
      <div className="offers-head">
        <div>
          <h2 id="offers-heading">Special Offers</h2>
          <p>Deals from Bahir Dar shops this week</p>
        </div>
        <Link to="/shop" className="offers-viewall">View All Deals <span aria-hidden="true">→</span></Link>
      </div>

      <div className="offers-grid">
        {OFFERS.map((offer) => (
          <Link to={offer.to} key={offer.title} className={`offer-card tone-${offer.tone}`}>
            <div className="offer-body">
              <span className="offer-tag">{offer.tag}</span>
              <h3>{offer.title}</h3>
              <p>{offer.text}</p>
              <span className="offer-cta">{offer.cta} <span aria-hidden="true">→</span></span>
            </div>
            <div className="offer-media">
              <img src={offer.img} alt="" onError={hideOnError} loading="lazy" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  </section>
);

export default SpecialOffers;