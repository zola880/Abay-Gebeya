// frontend/src/pages/cart/CartPage.jsx
import { useCart } from '../../context/CartContext';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';
import './CartPage.css';

const CartPage = () => {
  const { cartItems, updateQuantity, removeFromCart, cartTotal, getItemsByShop } = useCart();
  const shops = getItemsByShop();

  if (cartItems.length === 0) {
    return (
      <div className="cart-empty">
        <h2>Your Cart is Empty</h2>
        <p>Discover amazing products from Bahir Dar shops.</p>
        <Link to="/"><Button variant="primary">Start Shopping</Button></Link>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <div className="cart-header">
        <h1>Shopping Cart</h1>
        <span className="cart-count">{cartItems.length} items from {shops.length} shops</span>
      </div>

      <div className="cart-layout">
        <div className="cart-items">
          {shops.map((shopGroup, idx) => (
            <div key={idx} className="shop-cart-group">
              <div className="shop-cart-header">
                <h3>{shopGroup.shopInfo.name}</h3>
                <span className="shop-total">ETB {shopGroup.total}</span>
              </div>
              
              {shopGroup.items.map((item) => (
                <div key={item.product._id} className="cart-item">
                  <div className="item-image">
                    {item.product.images?.[0]?.url ? (
                      <img src={item.product.images[0].url} alt={item.product.name} />
                    ) : (
                      <div className="img-placeholder"></div>
                    )}
                  </div>
                  <div className="item-details">
                    <h4>{item.product.name}</h4>
                    <p className="item-price">ETB {item.product.price}</p>
                  </div>
                  <div className="item-actions">
                    <div className="quantity-control">
                      <button onClick={() => updateQuantity(item.product._id, item.quantity - 1)}>-</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.product._id, item.quantity + 1)}>+</button>
                    </div>
                    <button className="remove-btn" onClick={() => removeFromCart(item.product._id)}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h3>Order Summary</h3>
          <div className="summary-row">
            <span>Subtotal ({cartItems.length} items)</span>
            <span>ETB {cartTotal}</span>
          </div>
          <div className="summary-row">
            <span>Delivery Fee</span>
            <span className="text-muted">Calculated at checkout</span>
          </div>
          <div className="summary-total">
            <span>Total</span>
            <span>ETB {cartTotal}</span>
          </div>
          <Link to="/checkout">
            <Button variant="primary" fullWidth size="lg">Proceed to Checkout</Button>
          </Link>
          <p className="secure-note">🔒 Secure Multi-Shop Checkout</p>
        </div>
      </div>
    </div>
  );
};

export default CartPage;