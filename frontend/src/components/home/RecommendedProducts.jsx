// frontend/src/components/home/RecommendedProducts.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import productService from '../../services/productService';
import ProductCard from '../common/ProductCard';
import './RecommendedProducts.css';

const RecommendedProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await productService.getProducts({ limit: 8 });
        if (alive) setProducts(data?.data?.products || []);
      } catch (err) {
        console.error('Failed to load products:', err);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  // No empty band while the marketplace has no products yet
  if (!loading && products.length === 0) return null;

  return (
    <section className="recommended-section" aria-labelledby="rec-heading">
      <div className="container">
        <div className="rec-head">
          <div>
            <h2 id="rec-heading">Recommended for You</h2>
            <p>Popular picks from shops across Bahir Dar</p>
          </div>
          {/* Link instead of <a>: no full page reload */}
          <Link to="/shop" className="rec-view-all">View All <span aria-hidden="true">→</span></Link>
        </div>

        <div className="products-grid">
          {loading
            ? Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="rec-skeleton" aria-hidden="true">
                  <span className="sk-img" />
                  <span className="sk-line" />
                  <span className="sk-line short" />
                </div>
              ))
            : products.map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      </div>
    </section>
  );
};

export default RecommendedProducts;