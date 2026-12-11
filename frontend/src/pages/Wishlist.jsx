// frontend/src/pages/Wishlist.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import wishlistService from '../services/wishlistService';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/common/ProductCard';
import Footer from '../components/common/Footer';
import './Wishlist.css';

const Wishlist = () => {
  const { ids } = useWishlist();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    wishlistService
      .list()
      .then((d) => active && setProducts(d.data.products))
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [ids]);

  return (
    <>
      <div className="wishlist-page">
        <div className="container">
          <header className="wishlist-head">
            <h1>My Wishlist</h1>
            <p>Saved products from Bahir Dar shops ({products.length})</p>
          </header>

          {loading ? (
            <p className="text-muted">Loading your wishlist...</p>
          ) : products.length === 0 ? (
            <div className="wishlist-empty">
              <span className="empty-heart">♥</span>
              <h3>Nothing saved yet</h3>
              <p className="text-muted">Tap the heart on any product to keep it here.</p>
              <Link to="/shop" className="empty-cta">Browse Products</Link>
            </div>
          ) : (
            <div className="products-grid">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Wishlist;