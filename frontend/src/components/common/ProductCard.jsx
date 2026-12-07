// frontend/src/components/common/ProductCard.jsx
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault();   // stop the Link navigation
    e.stopPropagation();
    addToCart(product, 1);
  };

  return (
    <Link to={`/product/${product._id}`} className="product-card">
      <div className="product-image">
        {product.images && product.images.length > 0 ? (
          <img src={product.images[0].url} alt={product.name} />
        ) : (
          <div className="img-placeholder">No Image</div>
        )}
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