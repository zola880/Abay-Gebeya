// frontend/src/dashboard/shop/ShopOrders.jsx
import { useState, useEffect } from 'react';
import orderService from '../../services/orderService';
import Button from '../../components/common/Button';
import './ShopOrders.css';

const ShopOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending_shop_approval');

  useEffect(() => {
    fetchOrders();
  }, [filter]);

  const fetchOrders = async () => {
    try {
      const data = await orderService.getShopOrders(filter);
      setOrders(data.data.orders);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id) => {
    try {
      await orderService.acceptOrder(id);
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to accept');
    }
  };

  const handleReject = async (id) => {
    const reason = prompt('Why are you rejecting this order?');
    if (reason === null) return;
    try {
      await orderService.rejectOrder(id, reason);
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reject');
    }
  };

  const handleReady = async (id) => {
    try {
      await orderService.markReady(id);
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update');
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending_shop_approval': return '#FFA500';
      case 'accepted': return '#2196F3';
      case 'rejected': return '#F44336';
      case 'ready_for_pickup': return '#4CAF50';
      default: return '#999';
    }
  };

  return (
    <div className="shop-orders-container">
      <div className="orders-header">
        <h2>Manage Orders</h2>
        <div className="order-filters">
          <button 
            className={filter === 'pending_shop_approval' ? 'active' : ''}
            onClick={() => setFilter('pending_shop_approval')}
          >
            New ({orders.length})
          </button>
          <button 
            className={filter === 'accepted' ? 'active' : ''}
            onClick={() => setFilter('accepted')}
          >
            Accepted
          </button>
          <button 
            className={filter === 'ready_for_pickup' ? 'active' : ''}
            onClick={() => setFilter('ready_for_pickup')}
          >
            Ready
          </button>
          <button 
            className={filter === 'rejected' ? 'active' : ''}
            onClick={() => setFilter('rejected')}
          >
            Rejected
          </button>
        </div>
      </div>

      <div className="orders-list">
        {loading ? (
          <p>Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="empty-orders">
            <p>No orders found in this category.</p>
          </div>
        ) : (
          orders.map((order) => (
            <div key={order._id} className="order-card">
              <div className="order-card-header">
                <div className="order-id">
                  Order #{order._id.substring(0, 8)}
                  <span className="order-date">
                    {new Date(order.createdAt).toLocaleString()}
                  </span>
                </div>
                <div 
                  className="order-status-badge" 
                  style={{ backgroundColor: getStatusColor(order.orderStatus) }}
                >
                  {order.orderStatus.replace(/_/g, ' ')}
                </div>
              </div>

              <div className="order-customer">
                <strong>Customer:</strong> {order.customer?.name} ({order.customer?.phone})
              </div>
              
              <div className="order-address">
                <strong>Delivery:</strong> {order.checkout?.deliveryAddress?.street}, Bahir Dar
              </div>

              <div className="order-items">
                {order.items.map((item, idx) => (
                  <div key={idx} className="order-item-row">
                    <span>{item.quantity}x {item.name}</span>
                    <span>ETB {item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="order-total">
                Total: ETB {order.totalAmount}
              </div>

              {order.orderStatus === 'pending_shop_approval' && (
                <div className="order-actions">
                  <Button variant="primary" size="sm" onClick={() => handleAccept(order._id)}>
                    Accept Order
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => handleReject(order._id)}>
                    Reject
                  </Button>
                </div>
              )}

              {order.orderStatus === 'accepted' && (
                <div className="order-actions">
                  <Button variant="primary" size="sm" onClick={() => handleReady(order._id)}>
                    Mark Ready for Pickup
                  </Button>
                </div>
              )}
              
              {order.orderStatus === 'rejected' && (
                <div className="rejection-note">
                  Reason: {order.rejectionReason}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ShopOrders;