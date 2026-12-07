// frontend/src/pages/orders/OrderHistory.jsx
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import checkoutService from '../../services/checkoutService';
import './OrderHistory.css';

const OrderHistory = () => {
  const [checkouts, setCheckouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const message = location.state?.message;

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await checkoutService.getMyCheckouts();
        setCheckouts(data.data.checkouts);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  return (
    <div className="orders-container">
      <h1>My Orders</h1>

      {message && (
        <div className="success-banner">✅ {message} Your orders have been sent to the respective shops.</div>
      )}

      {loading ? (
        <p>Loading orders...</p>
      ) : checkouts.length === 0 ? (
        <p>No orders yet.</p>
      ) : (
        <div className="orders-list">
          {checkouts.map((checkout) => (
            <div key={checkout._id} className="checkout-card">
              <div className="checkout-header">
                <span className="checkout-id">Checkout #{checkout._id.substring(0, 8)}</span>
                <span className={`status-badge status-${checkout.paymentStatus}`}>
                  {checkout.paymentStatus.toUpperCase()}
                </span>
              </div>

              <div className="checkout-orders">
                {checkout.orders.map((order) => (
                  <div key={order._id} className="order-item">
                    <div className="order-shop">
                      <strong>{order.shop?.name || 'Unknown Shop'}</strong>
                      <span className="order-status">{order.orderStatus.replace(/_/g, ' ')}</span>

                      {order.delivery && (
                        <span className="delivery-line">
                          🚚 {order.delivery.type === 'platform_managed' ? 'ABAY GEBEYA Courier' : 'Shop Delivery'}
                          {' — '}{order.delivery.status.replace(/_/g, ' ')}
                        </span>
                      )}

                      {/* DEV MODE: In production this code arrives by SMS, not on-screen */}
                      {order.delivery?.otpCode && !order.delivery.otpUsed && (
                        <span className="otp-box">
                          Share this code with the courier at handover: <strong>{order.delivery.otpCode}</strong>
                        </span>
                      )}
                    </div>
                    <div className="order-details">
                      <span>{order.items.length} items</span>
                      <span className="order-total">ETB {order.totalAmount}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="checkout-footer">
                <span>Total: ETB {checkout.totalAmount}</span>
                <span>{new Date(checkout.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;