// frontend/src/pages/product/ProductDetail.jsx
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import productService from '../../services/productService';
import { useCart } from '../../context/CartContext';
import Button from '../../components/common/Button';
import './ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const data = await productService.getProduct(id);
        setProduct(data.data.product);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAdd = () => {
    addToCart(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) {
    return <div className="pdp-container"><p>Loading product...</p></div>;
  }

  if (!product) {
    return (
      <div className="pdp-container">
        <h2>Product not found</h2>
        <Link to="/shop" className="text-gold">Back to marketplace</Link>
      </div>
    );
  }

  return (
    <div className="pdp-container">
      <div className="pdp-grid">
        <div className="pdp-gallery">
          {product.images?.[0]?.url ? (
            <img src={product.images[0].url} alt={product.name} />
          ) : (
            <div className="pdp-placeholder">No Image</div>
          )}
        </div>

        <div className="pdp-info">
          <Link to={`/shop/${product.shop?._id}`} className="pdp-shop-link">
            <span className="shop-dot"></span> {product.shop?.name}
          </Link>
          <h1>{product.name}</h1>
          <div className="pdp-rating">
            ★ {product.rating || 0} ({product.numReviews || 0} reviews)
          </div>
          <div className="pdp-price">ETB {product.price}</div>
          <p className="pdp-stock">
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </p>

          <p className="pdp-desc">{product.description}</p>

          <div className="pdp-actions">
            <div className="quantity-control">
              <button onClick={() => setQty(Math.max(1, qty - 1))}>-</button>
              <span>{qty}</span>
              <button onClick={() => setQty(Math.min(product.stock, qty + 1))}>+</button>
            </div>
            <Button
              variant="primary"
              size="lg"
              onClick={handleAdd}
              disabled={product.stock === 0}
            >
              {added ? 'Added ✓' : 'Add to Cart'}
            </Button>
          </div>

          <div className="pdp-assurance">
            <span>🚚 Delivered within Bahir Dar</span>
            <span>🔒 Secure multi-shop checkout</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;