// frontend/src/dashboard/admin/AdminDeliveries.jsx
import { useState, useEffect, useCallback } from 'react';
import deliveryService from '../../services/deliveryService';
import Button from '../../components/common/Button';
import './AdminDeliveries.css';

const AdminDeliveries = () => {
  const [pending, setPending] = useState([]);
  const [couriers, setCouriers] = useState([]);
  const [all, setAll] = useState([]);
  const [picks, setPicks] = useState({});
  const [loading, setLoading] = useState(true);
  const [courierForm, setCourierForm] = useState({ name: '', email: '', phone: '', password: '' });

  const load = useCallback(async () => {
    try {
      const [pendData, courData, allData] = await Promise.all([
        deliveryService.getPending(),
        deliveryService.getCouriers(),
        deliveryService.getAllDeliveries(),
      ]);
      setPending(pendData.data.deliveries);
      setCouriers(courData.data.couriers);
      setAll(allData.data.deliveries);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const assign = async (deliveryId) => {
    const courierId = picks[deliveryId];
    if (!courierId) return alert('Select a courier first.');
    try {
      await deliveryService.assignCourier(deliveryId, courierId);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Assignment failed');
    }
  };

  const createCourier = async (e) => {
    e.preventDefault();
    try {
      await deliveryService.createCourier(courierForm);
      setCourierForm({ name: '', email: '', phone: '', password: '' });
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create courier');
    }
  };

  if (loading) return <div className="admin-deliveries-container"><p>Loading...</p></div>;

  return (
    <div className="admin-deliveries-container">
      <h2>Delivery Network Control</h2>

      <section className="admin-del-section">
        <h3>Waiting for Courier Assignment ({pending.length})</h3>
        {pending.length === 0 ? (
          <p className="text-muted">No delivery requests waiting.</p>
        ) : (
          pending.map((d) => (
            <div key={d._id} className="pending-card">
              <div className="pending-info">
                <strong>{d.shop?.name}</strong>
                <span>Pickup: {d.pickupAddress}</span>
                <span>Dropoff: {d.dropoffAddress}</span>
                <span>Fee: ETB {d.fee}</span>
              </div>
              <div className="pending-actions">
                <select
                  value={picks[d._id] || ''}
                  onChange={(e) => setPicks({ ...picks, [d._id]: e.target.value })}
                >
                  <option value="">Select courier...</option>
                  {couriers.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
                <Button size="sm" variant="primary" onClick={() => assign(d._id)}>Assign</Button>
              </div>
            </div>
          ))
        )}
      </section>

      <section className="admin-del-section">
        <h3>Platform Couriers</h3>
        <div className="courier-chips">
          {couriers.map((c) => (
            <span key={c._id} className="courier-chip">{c.name}</span>
          ))}
          {couriers.length === 0 && <p className="text-muted">No platform couriers yet.</p>}
        </div>
        <form onSubmit={createCourier} className="courier-form">
          <input placeholder="Full name" required value={courierForm.name}
            onChange={(e) => setCourierForm({ ...courierForm, name: e.target.value })} />
          <input placeholder="Email" type="email" required value={courierForm.email}
            onChange={(e) => setCourierForm({ ...courierForm, email: e.target.value })} />
          <input placeholder="Phone" value={courierForm.phone}
            onChange={(e) => setCourierForm({ ...courierForm, phone: e.target.value })} />
          <input placeholder="Temporary password" type="password" required minLength="6" value={courierForm.password}
            onChange={(e) => setCourierForm({ ...courierForm, password: e.target.value })} />
          <Button type="submit" size="sm" variant="outline">Add Courier</Button>
        </form>
      </section>

      <section className="admin-del-section">
        <h3>All Deliveries</h3>
        <table className="admin-del-table">
          <thead>
            <tr><th>Shop</th><th>Courier</th><th>Type</th><th>Status</th><th>Fee</th></tr>
          </thead>
          <tbody>
            {all.map((d) => (
              <tr key={d._id}>
                <td>{d.shop?.name}</td>
                <td>{d.courier?.name || '—'}</td>
                <td>{d.type === 'platform_managed' ? 'Platform' : 'Shop'}</td>
                <td className="status-cell">{d.status.replace(/_/g, ' ')}</td>
                <td>ETB {d.fee}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};

export default AdminDeliveries;