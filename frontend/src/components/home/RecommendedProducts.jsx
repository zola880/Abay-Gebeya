// frontend/src/components/home/RecommendedProducts.jsx
import { useEffect, useState } from 'react';
import productService from '../../services/productService';
import ProductCard from '../common/ProductCard';
import './RecommendedProducts.css';

const RecommendedProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await productService.getProducts({ limit: 8 });
        setProducts(data.data.products);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  return (
    <section className="recommended-section">
      <div className="container">
        <div className="section-header">
          <h2>Recommended for You</h2>
          <a href="/shop" className="view-all">View All →</a>
        </div>
        
        {loading ? (
          <p>Loading products...</p>
        ) : (
          <div className="products-grid">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default RecommendedProducts;