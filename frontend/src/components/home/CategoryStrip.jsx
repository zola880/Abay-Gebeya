// frontend/src/components/home/CategoryStrip.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import categoryService from '../../services/categoryService';
import './CategoryStrip.css';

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
            <span className="cat-grid-icon">▦</span>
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
              categories.slice(0, 6).map((cat, i) => (
                <Link to={`/shop?category=${cat._id}`} key={cat._id} className="category-card">
                  <span className={`cat-tile tile-${i % 6}`}>{cat.icon || '📦'}</span>
                  <span className="cat-name">{cat.name}</span>
                </Link>
              ))
            )}
            <Link to="/shop" className="category-card more-card">
              <span className="cat-tile tile-more">▦</span>
              <span className="cat-name">More Categories →</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default CategoryStrip;