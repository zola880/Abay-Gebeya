// frontend/src/pages/checkout/CheckoutPage.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import checkoutService from '../../services/checkoutService';
import Button from '../../components/common/Button';
import './CheckoutPage.css';

const CheckoutPage = () => {
  const { cartItems, cartTotal, clearCart, getItemsByShop } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  
  // Default address from user profile or manual entry
  const [address, setAddress] = useState({
    street: user?.addresses?.[0]?.street || '',
    city: 'Bahir Dar',
    phone: user?.phone || '',
    coordinates: user?.addresses?.[0]?.location?.coordinates || [37.3900, 11.5950],
  });

  const shops = getItemsByShop();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!address.street || !address.phone) {
      alert('Please fill in delivery details.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        cartItems: cartItems.map(item => ({
          product: { _id: item.product._id },
          quantity: item.quantity,
        })),
        deliveryAddress: address,
        paymentMethod,
      };

      const response = await checkoutService.createCheckout(payload);
      const checkoutId = response.data.checkout._id;
      
      clearCart();

      // NEW LOGIC: Handle Chapa Redirect vs COD
      if (paymentMethod === 'chapa') {
        const payRes = await paymentService.initialize(checkoutId);
        // Redirect the user's browser to Chapa's secure payment page
        window.location.href = payRes.data.checkoutUrl; 
      } else {
        // Cash on Delivery just goes to order history
        navigate('/orders', { state: { message: 'Order placed successfully! Pay on delivery.' } });
      }
      
    } catch (err) {
      alert(err.response?.data?.message || 'Checkout failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  if (cartItems.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="checkout-container">
      <h1>Checkout</h1>
      
      <form onSubmit={handleSubmit} className="checkout-layout">
        <div className="checkout-form">
          {/* Delivery Details */}
          <section className="checkout-section">
            <h3>Delivery Details (Bahir Dar)</h3>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" defaultValue={user?.name} disabled />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input 
                type="tel" 
                required 
                value={address.phone}
                onChange={(e) => setAddress({...address, phone: e.target.value})}
                placeholder="09..."
              />
            </div>
            <div className="form-group">
              <label>Street Address / Location Description</label>
              <input 
                type="text" 
                required 
                value={address.street}
                onChange={(e) => setAddress({...address, street: e.target.value})}
                placeholder="e.g., Near Blue Nile Bridge, Kebele 03"
              />
            </div>
          </section>

          {/* Payment Method */}
          <section className="checkout-section">
            <h3>Payment Method</h3>
            <div className="payment-options">
              <label className={`payment-option ${paymentMethod === 'cod' ? 'selected' : ''}`}>
                <input 
                  type="radio" 
                  name="payment" 
                  value="cod" 
                  checked={paymentMethod === 'cod'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <div className="option-content">
                  <strong>Cash on Delivery</strong>
                  <span>Pay when you receive your items</span>
                </div>
              </label>
              
              <label className={`payment-option ${paymentMethod === 'chapa' ? 'selected' : ''}`}>
                <input 
                  type="radio" 
                  name="payment" 
                  value="chapa" 
                  checked={paymentMethod === 'chapa'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <div className="option-content">
                  <strong>Online Payment (Chapa)</strong>
                  <span>Telebirr, CBE Birr, Cards</span>
                </div>
              </label>
            </div>
          </section>
        </div>

        {/* Order Summary Sidebar */}
        <div className="checkout-summary">
          <h3>Order Summary</h3>
          
          <div className="summary-shops">
            {shops.map((shop, idx) => (
              <div key={idx} className="summary-shop-item">
                <span>{shop.shopInfo.name}</span>
                <span>ETB {shop.total}</span>
              </div>
            ))}
          </div>

          <div className="summary-divider"></div>

          <div className="summary-row total">
            <span>Grand Total</span>
            <span>ETB {cartTotal}</span>
          </div>

          <Button type="submit" variant="primary" fullWidth size="lg" disabled={loading}>
            {loading ? 'Processing...' : `Place Order (ETB ${cartTotal})`}
          </Button>
          
          <p className="multi-shop-note">
            This will create {shops.length} separate orders for each shop.
          </p>
        </div>
      </form>
    </div>
  );
};

export default CheckoutPage;