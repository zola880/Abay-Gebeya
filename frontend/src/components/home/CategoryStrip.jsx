// frontend/src/components/home/CategoryStrip.jsx
import { useEffect, useState } from 'react';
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
};

const hideOnError = (e) => { e.target.style.display = 'none'; };

const CategoryStrip = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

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

          <div className="category-grid">
            {loading ? (
              <p className="text-muted">Loading categories...</p>
            ) : categories.length === 0 ? (
              <p className="text-muted">No categories available yet.</p>
            ) : (
              categories.slice(0, 6).map((cat) => (
                <Link to={`/shop?category=${cat._id}`} key={cat._id} className="category-card">
                  <span className="cat-tile">
                    <i className="tile-fb">{cat.icon || '📦'}</i>
                    {CATEGORY_IMG[cat.slug] && (
                      <img src={CATEGORY_IMG[cat.slug]} alt={cat.name} onError={hideOnError} />
                    )}
                  </span>
                  <span className="cat-name">{cat.name}</span>
                </Link>
              ))
            )}
            <Link to="/shop" className="category-card more-card">
              <span className="cat-tile tile-more"><GridIcon /></span>
              <span className="cat-name">More Categories →</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default CategoryStrip;