// frontend/src/components/home/CategoryStrip.jsx
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import categoryService from '../../services/categoryService';
import './CategoryStrip.css';

const GridIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.6" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" />
  </svg>
);

const CATEGORY_IMG = {
  'fashion-apparel': '/images/cat-fashion.jpg',
  'electronics': '/images/cat-electronics.jpg',
  'home-living': '/images/cat-home.jpg',
  'beauty-personal-care': '/images/cat-beauty.jpg',
  'sports-outdoors': '/images/cat-sports.jpg',
  'health-wellness': '/images/cat-wellness.jpg',
  'groceries': '/images/cat-groceries.jpg',
  'books-media': '/images/cat-books.jpg',
  'automotive': '/images/cat-auto.jpg',
};

const hideOnError = (e) => { e.target.style.display = 'none'; };

const CategoryStrip = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);
  const stateRef = useRef({ paused: false, dragging: false, startX: 0, startLeft: 0 });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await categoryService.getCategories();
        setCategories(data.data.categories);
      } catch (err) {
        console.error('Failed to load categories:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  // Infinite seamless auto-scroll (duplicated list, wrap at half width)
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || categories.length === 0) return;

    let raf;
    const step = () => {
      const st = stateRef.current;
      if (!st.paused && !st.dragging) {
        el.scrollLeft += 0.5;
        const half = el.scrollWidth / 2;
        if (half > 0 && el.scrollLeft >= half - 1) el.scrollLeft -= half;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [categories]);

  const setPaused = (p) => { stateRef.current.paused = p; };

  // Drag-to-scroll with mouse
  const onPointerDown = (e) => {
    const el = scrollRef.current;
    stateRef.current.dragging = true;
    stateRef.current.startX = e.clientX;
    stateRef.current.startLeft = el.scrollLeft;
    el.classList.add('dragging');
  };
  const onPointerMove = (e) => {
    const st = stateRef.current;
    if (!st.dragging) return;
    scrollRef.current.scrollLeft = st.startLeft - (e.clientX - st.startX);
  };
  const endDrag = () => {
    stateRef.current.dragging = false;
    scrollRef.current?.classList.remove('dragging');
  };

  const nudge = (dir) => scrollRef.current?.scrollBy({ left: dir * 340, behavior: 'smooth' });

  const loop = [...categories, ...categories];

  return (
    <div className="category-wrap">
      <div className="container">
        <section className="category-strip">
          <div className="category-header">
            <span className="cat-grid-icon"><GridIcon /></span>
            <div>
              <h3>Shop by Category</h3>
              <p>Find what you need</p>
            </div>
          </div>

          <div className="category-scroll-wrap">
            <button className="scroll-btn prev" onClick={() => nudge(-1)} aria-label="Scroll categories left">‹</button>

            <div
              className="category-scroll"
              ref={scrollRef}
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => { setPaused(false); endDrag(); }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerLeave={endDrag}
            >
              <div className="category-grid">
                {loading ? (
                  <p className="text-muted" style={{ padding: '1rem' }}>Loading categories...</p>
                ) : (
                  loop.map((cat, i) => (
                    <Link
                      to={`/shop?category=${cat._id}`}
                      key={`${cat._id}-${i}`}
                      className="category-card"
                      draggable={false}
                    >
                      <span className="cat-tile">
                        <i className="tile-fb">{cat.icon || '📦'}</i>
                        {CATEGORY_IMG[cat.slug] && (
                          <img src={CATEGORY_IMG[cat.slug]} alt={cat.name} onError={hideOnError} draggable={false} />
                        )}
                      </span>
                      <span className="cat-name">{cat.name}</span>
                    </Link>
                  ))
                )}
              </div>
            </div>

            <button className="scroll-btn next" onClick={() => nudge(1)} aria-label="Scroll categories right">›</button>
          </div>

          <Link to="/shop" className="category-card more-card" draggable={false}>
            <span className="cat-tile tile-more"><GridIcon /></span>
            <span className="cat-name">More Categories →</span>
          </Link>
        </section>
      </div>
    </div>
  );
};

export default CategoryStrip;