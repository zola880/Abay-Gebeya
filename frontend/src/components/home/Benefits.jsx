// frontend/src/components/home/Benefits.jsx
import './Benefits.css';

const BENEFITS = [
  { icon: '🛒', title: 'One Cart, Many Shops', text: 'Buy from several Bahir Dar businesses in a single checkout — we split the orders automatically.' },
  { icon: '✅', title: 'Verified Local Shops', text: 'Every store is reviewed and approved by our team before it can sell on the marketplace.' },
  { icon: '🚚', title: 'Fast City Delivery', text: 'Shop couriers or ABAY GEBEYA riders deliver anywhere inside Bahir Dar, with OTP proof of delivery.' },
  { icon: '🔒', title: 'Secure Payments', text: 'Pay online with Chapa (Telebirr, CBE Birr, cards) or cash on delivery — your choice.' },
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