// frontend/src/components/home/CategoryStrip.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import categoryService from '../../services/categoryService';
import './CategoryStrip.css';

const GridIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <rect x="3.5" y="3.5" width="7" height="7" rx="2.2" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="2.2" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="2.2" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="2.2" />
  </svg>
);

// Transparent PNG cut-outs give the exact mockup look; JPGs on white also work (multiply blend).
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

const MAX_VISIBLE = 6; // the mockup shows 6 categories + "More Categories"

const hideOnError = (e) => { e.currentTarget.style.display = 'none'; };

const CategoryStrip = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await categoryService.getCategories();
        if (alive) setCategories(data?.data?.categories || []);
      } catch (err) {
        console.error('Failed to load categories:', err);
        if (alive) setError(true);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  const visible = categories.slice(0, MAX_VISIBLE);

  return (
    <div className="category-wrap">
      <div className="container">
        <section className="category-strip" aria-labelledby="cat-heading">
          <div className="category-header">
            <span className="cat-grid-icon"><GridIcon /></span>
            <div>
              <h3 id="cat-heading">Shop by Category</h3>
              <p>Find what you need</p>
            </div>
          </div>

          <div className="category-row">
            {loading &&
              Array.from({ length: MAX_VISIBLE }, (_, i) => (
                <div key={i} className="category-card skeleton" aria-hidden="true">
                  <span className="cat-tile" />
                  <span className="sk-line" />
                </div>
              ))}

            {!loading && (error || visible.length === 0) && (
              <p className="cat-empty">
                {error ? 'Categories could not be loaded. Refresh the page to try again.' : 'No categories yet.'}
              </p>
            )}

            {!loading && visible.map((cat) => (
              <Link key={cat._id} to={`/shop?category=${cat._id}`} className="category-card">
                <span className="cat-tile">
                  <i className="tile-fb" aria-hidden="true">{cat.icon || '📦'}</i>
                  {CATEGORY_IMG[cat.slug] && (
                    <img src={CATEGORY_IMG[cat.slug]} alt="" onError={hideOnError} loading="lazy" />
                  )}
                </span>
                <span className="cat-name">{cat.name}</span>
              </Link>
            ))}

            <Link to="/shop" className="category-card more-card">
              <span className="cat-tile tile-more"><GridIcon /></span>
              <span className="cat-name">More<br />Categories <span aria-hidden="true">→</span></span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default CategoryStrip;