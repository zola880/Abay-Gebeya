// frontend/src/dashboard/delivery/CourierDashboard.jsx
import { useState, useEffect, useCallback } from 'react';
import deliveryService from '../../services/deliveryService';
import Button from '../../components/common/Button';
import './CourierDashboard.css';

const NEXT_ACTION = {
  assigned: { label: 'Accept Delivery', status: 'accepted' },
  accepted: { label: 'Arrived at Shop', status: 'arrived_at_shop' },
  arrived_at_shop: { label: 'Picked Up', status: 'picked_up' },
  picked_up: { label: 'Start Transit', status: 'in_transit' },
  in_transit: { label: 'Arrived at Customer', status: 'arrived_at_customer' },
};

const CourierDashboard = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [otpInputs, setOtpInputs] = useState({});

  const load = useCallback(async () => {
    try {
      const data = await deliveryService.getMyDeliveries();
      setDeliveries(data.data.deliveries);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const advance = async (id, status) => {
    let failureReason;
    if (status === 'failed') {
      failureReason = prompt('Reason for failure?');
      if (failureReason === null) return;
    }
    try {
      await deliveryService.updateStatus(id, status, failureReason);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    }
  };

  const complete = async (id) => {
    const otp = otpInputs[id];
    if (!otp) return alert('Enter the OTP code given by the customer.');
    try {
      await deliveryService.completeDelivery(id, otp);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'OTP verification failed');
    }
  };

  if (loading) return <div className="courier-container"><p>Loading deliveries...</p></div>;

  const active = deliveries.filter((d) => d.status !== 'delivered' && d.status !== 'cancelled');
  const completed = deliveries.filter((d) => d.status === 'delivered');

  return (
    <div className="courier-container">
      <h2>My Deliveries</h2>

      <section className="courier-section">
        <h3>Active Assignments</h3>
        {active.length === 0 ? (
          <p className="text-muted">No active deliveries assigned to you.</p>
        ) : (
          active.map((d) => (
            <div key={d._id} className="courier-card">
              <div className="courier-card-top">
                <strong>Order #{d.order?._id?.substring(0, 8)}</strong>
                <span className="courier-status">{d.status.replace(/_/g, ' ')}</span>
              </div>

              <div className="courier-route">
                <p><span className="route-label">Pickup:</span> {d.pickupAddress} — {d.shop?.name}</p>
                <p><span className="route-label">Dropoff:</span> {d.dropoffAddress}</p>
                <p><span className="route-label">Customer phone:</span> {d.customerPhone}</p>
                {d.instructions && <p><span className="route-label">Notes:</span> {d.instructions}</p>}
              </div>

              <div className="courier-items">
                {d.order?.items?.map((item, i) => (
                  <span key={i}>{item.quantity}x {item.name}</span>
                ))}
              </div>

              <div className="courier-actions">
                {NEXT_ACTION[d.status] && (
                  <Button size="sm" variant="primary" onClick={() => advance(d._id, NEXT_ACTION[d.status].status)}>
                    {NEXT_ACTION[d.status].label}
                  </Button>
                )}

                {d.status === 'arrived_at_customer' && (
                  <div className="otp-row">
                    <input
                      placeholder="Customer OTP"
                      maxLength="6"
                      value={otpInputs[d._id] || ''}
                      onChange={(e) => setOtpInputs({ ...otpInputs, [d._id]: e.target.value })}
                    />
                    <Button size="sm" variant="primary" onClick={() => complete(d._id)}>
                      Verify & Complete
                    </Button>
                  </div>
                )}

                {(d.status === 'in_transit' || d.status === 'arrived_at_customer') && (
                  <Button size="sm" variant="secondary" onClick={() => advance(d._id, 'failed')}>
                    Report Problem
                  </Button>
                )}

                {d.status === 'failed' && (
                  <Button size="sm" variant="outline" onClick={() => advance(d._id, 'in_transit')}>
                    Retry Delivery
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </section>

      <section className="courier-section">
        <h3>Completed Deliveries</h3>
        {completed.length === 0 ? (
          <p className="text-muted">No completed deliveries yet.</p>
        ) : (
          completed.map((d) => (
            <div key={d._id} className="courier-card completed">
              <strong>Order #{d.order?._id?.substring(0, 8)}</strong>
              <span>Delivered {new Date(d.deliveredAt).toLocaleString()}</span>
              <span className="earning">Earnings: ETB {d.courierEarnings}</span>
            </div>
          ))
        )}
      </section>
    </div>
  );
};

export default CourierDashboard;