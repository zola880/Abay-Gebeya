// frontend/src/dashboard/shop/ShopDelivery.jsx
import { useState, useEffect, useCallback } from 'react';
import orderService from '../../services/orderService';
import deliveryService from '../../services/deliveryService';
import Button from '../../components/common/Button';
import './ShopDelivery.css';

const ShopDelivery = () => {
  const [readyOrders, setReadyOrders] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [method, setMethod] = useState({});
  const [employeePick, setEmployeePick] = useState({});
  const [empForm, setEmpForm] = useState({ name: '', email: '', phone: '', password: '' });

  const load = useCallback(async () => {
    try {
      const [ordersData, empData, delData] = await Promise.all([
        orderService.getShopOrders('ready_for_pickup'),
        deliveryService.getEmployees(),
        deliveryService.getShopDeliveries(),
      ]);
      const withDelivery = new Set(delData.data.deliveries.map((d) => d.order._id));
      setReadyOrders(ordersData.data.orders.filter((o) => !withDelivery.has(o._id)));
      setEmployees(empData.data.employees);
      setDeliveries(delData.data.deliveries);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const submitRequest = async (orderId) => {
    const m = method[orderId] || 'shop_managed';
    const payload = { orderId, method: m, instructions: '' };
    if (m === 'shop_managed') {
      const emp = employeePick[orderId];
      if (!emp) return alert('Select one of your delivery employees.');
      payload.employeeId = emp;
    }
    try {
      await deliveryService.requestDelivery(payload);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create delivery');
    }
  };

  const addEmployee = async (e) => {
    e.preventDefault();
    try {
      await deliveryService.addEmployee(empForm);
      setEmpForm({ name: '', email: '', phone: '', password: '' });
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add employee');
    }
  };

  if (loading) return <div className="shop-delivery-container"><p>Loading...</p></div>;

  return (
    <div className="shop-delivery-container">
      <h2>Delivery Management</h2>

      <section className="delivery-section">
        <h3>Orders Ready for Delivery Setup</h3>
        {readyOrders.length === 0 ? (
          <p className="text-muted">No ready orders waiting for delivery setup.</p>
        ) : (
          readyOrders.map((order) => (
            <div key={order._id} className="delivery-setup-card">
              <div className="setup-info">
                <strong>Order #{order._id.substring(0, 8)}</strong>
                <span>ETB {order.totalAmount} · {order.items.length} item(s)</span>
                <span className="text-muted">{order.checkout?.deliveryAddress?.street}, Bahir Dar</span>
              </div>
              <div className="setup-controls">
                <select
                  value={method[order._id] || 'shop_managed'}
                  onChange={(e) => setMethod({ ...method, [order._id]: e.target.value })}
                >
                  <option value="shop_managed">My own delivery employee</option>
                  <option value="platform_managed">Request ABAY GEBEYA courier</option>
                </select>

                {(method[order._id] || 'shop_managed') === 'shop_managed' && (
                  <select
                    value={employeePick[order._id] || ''}
                    onChange={(e) => setEmployeePick({ ...employeePick, [order._id]: e.target.value })}
                  >
                    <option value="">Select employee...</option>
                    {employees.map((emp) => (
                      <option key={emp._id} value={emp._id}>{emp.name}</option>
                    ))}
                  </select>
                )}

                <Button size="sm" variant="primary" onClick={() => submitRequest(order._id)}>
                  Set Up Delivery
                </Button>
              </div>
            </div>
          ))
        )}
      </section>

      <section className="delivery-section">
        <h3>My Delivery Employees</h3>
        <div className="employees-list">
          {employees.length === 0 ? (
            <p className="text-muted">No delivery employees registered yet.</p>
          ) : (
            employees.map((emp) => (
              <div key={emp._id} className="employee-chip">
                <strong>{emp.name}</strong>
                <span>{emp.phone || emp.email}</span>
              </div>
            ))
          )}
        </div>
        <form onSubmit={addEmployee} className="employee-form">
          <input placeholder="Full name" required value={empForm.name}
            onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })} />
          <input placeholder="Email" type="email" required value={empForm.email}
            onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })} />
          <input placeholder="Phone" value={empForm.phone}
            onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })} />
          <input placeholder="Temporary password" type="password" required minLength="6" value={empForm.password}
            onChange={(e) => setEmpForm({ ...empForm, password: e.target.value })} />
          <Button type="submit" size="sm" variant="outline">Add Employee</Button>
        </form>
      </section>

      <section className="delivery-section">
        <h3>Active & Past Deliveries</h3>
        {deliveries.length === 0 ? (
          <p className="text-muted">No deliveries yet.</p>
        ) : (
          <table className="deliveries-table">
            <thead>
              <tr><th>Order</th><th>Type</th><th>Courier</th><th>Status</th><th>Fee</th></tr>
            </thead>
            <tbody>
              {deliveries.map((d) => (
                <tr key={d._id}>
                  <td>#{d.order?._id?.substring(0, 8)}</td>
                  <td>{d.type === 'platform_managed' ? 'ABAY GEBEYA' : 'Own employee'}</td>
                  <td>{d.courier?.name || '— waiting for admin —'}</td>
                  <td className="status-cell">{d.status.replace(/_/g, ' ')}</td>
                  <td>ETB {d.fee}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
};

export default ShopDelivery;