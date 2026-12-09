// frontend/src/components/home/Benefits.jsx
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
  { icon: <IconCart />, title: 'One Cart, Many Shops', text: 'Buy from several Bahir Dar businesses in a single checkout — we split the orders automatically.' },
  { icon: <IconShield />, title: 'Verified Local Shops', text: 'Every store is reviewed and approved by our team before it can sell on the marketplace.' },
  { icon: <IconTruck />, title: 'Fast City Delivery', text: 'Shop couriers or ABAY GEBEYA riders deliver anywhere inside Bahir Dar, with OTP proof of delivery.' },
  { icon: <IconLock />, title: 'Secure Payments', text: 'Pay online with Chapa (Telebirr, CBE Birr, cards) or cash on delivery — your choice.' },
];

const Benefits = () => {
  return (
    <section className="benefits-section" id="benefits">
      <div className="container">
        <div className="benefits-head">
          <h2>Why Bahir Dar Shops Smarter With Us</h2>
          <p>A connected marketplace built only for our city</p>
        </div>
        <div className="benefits-grid">
          {BENEFITS.map((b) => (
            <div key={b.title} className="benefit-card">
              <span className="benefit-icon">{b.icon}</span>
              <h4>{b.title}</h4>
              <p>{b.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Benefits;