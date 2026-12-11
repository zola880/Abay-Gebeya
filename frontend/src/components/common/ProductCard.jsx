// frontend/src/components/common/ProductCard.jsx
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { has, toggle } = useWishlist();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
  };

  const handleWish = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return navigate('/login');
    return toggle(product._id);
  };

  return (
    <Link to={`/product/${product._id}`} className="product-card">
      <div className="product-image">
        {product.images && product.images.length > 0 ? (
          <img src={product.images[0].url} alt={product.name} />
        ) : (
          <div className="img-placeholder">No Image</div>
        )}

        <button
          className={`wish-btn ${has(product._id) ? 'active' : ''}`}
          onClick={handleWish}
          title={has(product._id) ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          ♥
        </button>

        {product.stock > 0 && product.stock < 5 && (
          <span className="stock-badge low">Low Stock</span>
        )}
        {product.stock === 0 && (
          <span className="stock-badge out">Out of Stock</span>
        )}
      </div>

      <div className="product-info">
        <div className="product-shop">
          <span className="shop-dot"></span>
          {product.shop?.name || 'Unknown Shop'}
        </div>
        <h4 className="product-name">{product.name}</h4>
        <div className="product-meta">
          <span className="product-price">ETB {product.price}</span>
          <div className="product-rating">★ {product.rating || 0}</div>
        </div>
        <button
          className="add-cart-btn"
          onClick={handleAddToCart}
          disabled={product.stock === 0}
        >
          {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </Link>
  );
};

export default ProductCard;