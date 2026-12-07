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
    <section className="category-strip">
      <div className="container">
        <div className="category-header">
          <h3>Shop by Category</h3>
          <p>Find what you need in Bahir Dar</p>
        </div>
        <div className="category-grid">
          {loading ? (
            <p className="text-muted">Loading categories...</p>
          ) : categories.length === 0 ? (
            <p className="text-muted">No categories available yet.</p>
          ) : (
            categories.map((cat) => (
              <Link to={`/shop?category=${cat._id}`} key={cat._id} className="category-card">
                <div className="cat-icon">{cat.icon || '📦'}</div>
                <span>{cat.name}</span>
              </Link>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

export default CategoryStrip;