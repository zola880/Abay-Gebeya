// frontend/src/dashboard/shop/ShopDashboard.jsx
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import shopService from '../../services/shopService';
import Button from '../../components/common/Button';
import './ShopDashboard.css';

const ShopDashboard = () => {
  const { user } = useAuth();
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'General',
    phone: '',
    address: { street: '', city: 'Bahir Dar' },
    location: { coordinates: [37.3900, 11.5950] }, // Default Bahir Dar center
  });
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchShop = async () => {
      try {
        const data = await shopService.getMyShop();
        setShop(data.data.shop);
      } catch (err) {
        // 404 means no shop yet, which is fine
        if (err.response?.status !== 404) {
          console.error(err);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchShop();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await shopService.createShop(formData);
      setShop(data.data.shop);
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create shop');
    }
  };

  if (loading) return <div className="dashboard-loading">Loading...</div>;

  // Case 1: No shop yet -> Show Registration Form
  if (!shop || showForm) {
    return (
      <div className="shop-dashboard-container">
        <div className="shop-card">
          <h2>Register Your Shop</h2>
          <p className="text-muted">Join ABAY GEBEYA and start selling in Bahir Dar.</p>
          
          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit} className="shop-form">
            <div className="form-group">
              <label>Shop Name</label>
              <input 
                type="text" 
                required 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            
            <div className="form-group">
              <label>Description</label>
              <textarea 
                required 
                rows="4"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              ></textarea>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Category</label>
                <select 
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                >
                  <option value="Fashion">Fashion & Apparel</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Groceries">Groceries</option>
                  <option value="Home">Home & Living</option>
                  <option value="Services">Services</option>
                </select>
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input 
                  type="tel" 
                  required 
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Street Address (Bahir Dar)</label>
              <input 
                type="text" 
                required 
                placeholder="e.g., Near Tana Hotel, Kebele 02"
                value={formData.address.street}
                onChange={(e) => setFormData({
                  ...formData, 
                  address: {...formData.address, street: e.target.value}
                })}
              />
            </div>

            <Button type="submit" variant="primary" fullWidth>Submit for Approval</Button>
          </form>
        </div>
      </div>
    );
  }

  // Case 2: Shop exists -> Show Status
  return (
    <div className="shop-dashboard-container">
      <div className="shop-status-card">
        <h2>{shop.name}</h2>
        <div className={`status-badge status-${shop.approvalStatus}`}>
          {shop.approvalStatus.toUpperCase()}
        </div>
        
        {shop.approvalStatus === 'pending' && (
          <div className="status-message">
            <p>Your shop application is under review by our administrators.</p>
            <p className="text-muted">You will be able to add products once approved.</p>
          </div>
        )}

        {shop.approvalStatus === 'rejected' && (
          <div className="status-message error">
            <p>Your application was rejected.</p>
            <p className="reason">Reason: {shop.rejectionReason}</p>
            <Button variant="outline" onClick={() => setShowForm(true)}>Edit & Resubmit</Button>
          </div>
        )}

        {shop.approvalStatus === 'approved' && (
          <div className="status-message success">
            <p>Congratulations! Your shop is live.</p>
            <Button variant="primary">Go to Product Management</Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShopDashboard;