// frontend/src/components/home/Hero.jsx
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './Hero.css';

const StoreIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 10 5.5 5h13L20 10" />
    <path d="M4 10a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0" />
    <path d="M6 12.5V19h12v-6.5" />
    <path d="M10 19v-4h4v4" />
  </svg>
);

/* 4 sets of shop cards, one per dot. Replace with real shops whenever you like. */
const SLIDES = [
  [
    { name: 'Fashion Hub', rating: '4.8', count: '2.1k', img: '/images/fc-sneaker.jpg', emoji: '👟' },
    { name: 'Tech World', rating: '4.7', count: '1.5k', img: '/images/fc-headphones.jpg', emoji: '🎧' },
    { name: 'Style Corner', rating: '4.9', count: '980', img: '/images/fc-bag.jpg', emoji: '👜' },
  ],
  [
    { name: 'Royal Fashion', rating: '4.8', count: '1.9k', img: '/images/cat-fashion.jpg', emoji: '👔' },
    { name: 'Dream Home', rating: '4.9', count: '860', img: '/images/cat-home.jpg', emoji: '🛋️' },
    { name: 'Beauty Zone', rating: '4.8', count: '1.2k', img: '/images/cat-beauty.jpg', emoji: '💄' },
  ],
  [
    { name: 'Tech World', rating: '4.7', count: '1.5k', img: '/images/cat-electronics.jpg', emoji: '📱' },
    { name: 'Lake Sports', rating: '4.6', count: '540', img: '/images/cat-sports.jpg', emoji: '⚽' },
    { name: 'Wellness Corner', rating: '4.8', count: '710', img: '/images/cat-wellness.jpg', emoji: '🧴' },
  ],
  [
    { name: 'Tana Market', rating: '4.7', count: '2.4k', img: '/images/cat-groceries.jpg', emoji: '🛒' },
    { name: 'Abay Books', rating: '4.9', count: '430', img: '/images/cat-books.jpg', emoji: '📚' },
    { name: 'Auto Point', rating: '4.6', count: '390', img: '/images/cat-auto.jpg', emoji: '🚗' },
  ],
];

const INTERVAL = 5000; // ms between card sets

const hideOnError = (e) => { e.currentTarget.style.display = 'none'; };

const Hero = () => {
  const [slide, setSlide] = useState(0);
  const pausedRef = useRef(false);

  // Auto-rotate the card sets (skipped for reduced-motion users)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => {
      if (!pausedRef.current && !document.hidden) setSlide((s) => (s + 1) % SLIDES.length);
    }, INTERVAL);
    return () => clearInterval(id);
  }, [slide]); // restarting on change gives a full interval after a manual pick

  const pause = (p) => () => { pausedRef.current = p; };

  return (
    <section className="hero-section" aria-labelledby="hero-title">
      {/* Photo panel: the image carries the woman, arch and city */}
      <div className="hero-photo" role="img" aria-label="A shopper in Bahir Dar holding an ABAY GEBEYA bag">
        <svg className="photo-birds" viewBox="0 0 140 44" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <path d="M10 16q5.5-6.5 11 0q5.5-6.5 11 0" />
          <path d="M62 9q4.5-5.5 9 0q4.5-5.5 9 0" />
          <path d="M104 20q4.5-5.5 9 0q4.5-5.5 9 0" />
        </svg>
        <div className="photo-script" aria-hidden="true">
          <span>Support<br />Local Business</span>
          <svg viewBox="0 0 220 24" fill="none" stroke="var(--color-accent-gold)" strokeWidth="4" strokeLinecap="round">
            <path className="swoosh" d="M6 16c60 6 140 2 208-12" pathLength="1" />
          </svg>
        </div>
      </div>

      <div className="container hero-container">
        <div className="hero-content">
          <span className="hero-badge">
            <span className="badge-dot" aria-hidden="true" /> Ethiopia's Smart Marketplace
          </span>

          <h1 id="hero-title" className="hero-title">ABAY GEBEYA</h1>
          <p className="hero-tagline">
            Shop Smarter. Live <span className="gold">Better.</span>
          </p>

          <p className="hero-description">
            Discover products from multiple local shops, manage your business,
            and enjoy fast delivery — all in one place.
          </p>

          <div className="hero-actions">
            <Link to="/shop" className="hero-btn-dark">
              Start Shopping <span className="arr" aria-hidden="true">→</span>
            </Link>
            <Link to="/stores" className="hero-btn-outline">
              <StoreIcon /> Explore Shops
            </Link>
          </div>

          <div className="hero-stats">
            <div className="stat-avatars" aria-hidden="true">
              {[1, 2, 3, 4].map((n) => (
                <span key={n} className="av">
                  <img src={`/images/avatar-${n}.jpg`} alt="" onError={hideOnError} />
                  <i className={`av-fb av-${n}`} />
                </span>
              ))}
            </div>
            <div className="stat-text">
              <span><strong>10K+</strong> Happy Customers</span>
              <small>Across Bahir Dar</small>
            </div>
          </div>
        </div>

        {/* Shop cards stacked along the photo's left edge; dots switch the set */}
        <div
          className="hero-visual"
          onMouseEnter={pause(true)}
          onMouseLeave={pause(false)}
          onFocus={pause(true)}
          onBlur={pause(false)}
        >
          {SLIDES[slide].map((c, i) => (
            <Link
              key={i}
              to={`/stores?search=${encodeURIComponent(c.name)}`}
              className={`float-card fc-${i + 1}`}
              aria-label={`${c.name}, rated ${c.rating} from ${c.count} reviews`}
            >
              {/* inner part re-mounts per slide so it can fade in while the outer card keeps floating */}
              <span className="fc-inner" key={`${slide}-${i}`} style={{ '--i': i }}>
                <span className="fc-corner"><StoreIcon /></span>
                <span className="fc-tile">
                  <span className="fc-emoji" aria-hidden="true">{c.emoji}</span>
                  <img src={c.img} alt="" onError={hideOnError} />
                </span>
                <span className="fc-info">
                  <span className="fc-store"><StoreIcon /> {c.name}</span>
                  <small>
                    <i className="star" aria-hidden="true">★</i> {c.rating}{' '}
                    <i className="cnt">({c.count})</i>
                  </small>
                </span>
              </span>
            </Link>
          ))}

          <div className="hero-dots" role="group" aria-label="Featured shop sets">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`dot ${i === slide ? 'active' : ''}`}
                aria-label={`Show shop set ${i + 1}`}
                aria-current={i === slide ? 'true' : undefined}
                onClick={() => setSlide(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;