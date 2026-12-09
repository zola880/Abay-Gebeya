// frontend/src/components/home/Benefits.jsx
import { Link } from 'react-router-dom';
import './Benefits.css';

const IconCart = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="20" r="1.6" /><circle cx="17" cy="20" r="1.6" />
    <path d="M3 4h2l2.6 12h10.8L21 8H6" />
  </svg>
);
const IconShield = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3 5 6v5c0 4.4 3 8.4 7 10 4-1.6 7-5.6 7-10V6l-7-3z" />
    <path d="m9 11.5 2.2 2.2L15.5 9" />
  </svg>
);
const IconTruck = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6h11v10H3z" /><path d="M14 9h4l3 3v4h-7" />
    <circle cx="7" cy="18" r="1.8" /><circle cx="17.5" cy="18" r="1.8" />
  </svg>
);
const IconLock = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    <path d="M12 15v2" />
  </svg>
);

const BENEFITS = [
  { icon: <IconCart />, title: 'One Cart, Many Shops', text: 'Buy from several Bahir Dar businesses in a single checkout — orders are split to each shop automatically.' },
  { icon: <IconShield />, title: 'Verified Local Shops', text: 'Every store is reviewed and approved by our team before it can sell on the marketplace.' },
  { icon: <IconTruck />, title: 'Fast City Delivery', text: 'Shop couriers or ABAY GEBEYA riders deliver anywhere inside Bahir Dar, with OTP proof of delivery.' },
  { icon: <IconLock />, title: 'Secure Payments', text: 'Pay online with Chapa (Telebirr, CBE Birr, cards) or cash on delivery — your choice.' },
];

const Benefits = () => {
  return (
    <section className="benefits-section" id="benefits">
      <div className="container benefits-layout">
        <div className="benefits-intro">
          <span className="benefits-script">Why ABAY GEBEYA</span>
          <h2>One marketplace for every shop in Bahir Dar.</h2>
          <p>
            Customers get one cart, one checkout and trusted local delivery.
            Shop owners get a storefront, order book, delivery network and
            business insights — without leaving the city they serve.
          </p>
          <Link to="/register" className="benefits-cta">Open Your Shop Today →</Link>
        </div>

        <div className="benefits-list">
          {BENEFITS.map((b) => (
            <div className="benefit-row" key={b.title}>
              <span className="benefit-icon">{b.icon}</span>
              <div className="benefit-copy">
                <h4>{b.title}</h4>
                <p>{b.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Benefits;