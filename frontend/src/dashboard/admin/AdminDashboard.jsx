// frontend/src/dashboard/admin/AdminDashboard.jsx
import { useState, useEffect } from 'react';
import adminService from '../../services/adminService';
import Button from '../../components/common/Button';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');

  useEffect(() => {
    fetchShops();
  }, [filter]);

  const fetchShops = async () => {
    try {
      const data = await adminService.getShops(filter);
      setShops(data.data.shops);
    } catch (err) {
      console.error('Failed to fetch shops', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (id, status) => {
    let reason = '';
    if (status === 'rejected') {
      reason = prompt('Enter rejection reason:');
      if (!reason) return;
    }

    try {
      await adminService.updateApproval(id, status, reason);
      fetchShops(); // Refresh list
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed');
    }
  };

  return (
    <div className="admin-dashboard-container">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <div className="admin-filters">
          <button 
            className={filter === 'pending' ? 'active' : ''} 
            onClick={() => setFilter('pending')}
          >
            Pending ({shops.length})
          </button>
          <button 
            className={filter === 'approved' ? 'active' : ''} 
            onClick={() => setFilter('approved')}
          >
            Approved
          </button>
          <button 
            className={filter === 'rejected' ? 'active' : ''} 
            onClick={() => setFilter('rejected')}
          >
            Rejected
          </button>
        </div>
      </div>

      <div className="admin-content">
        {loading ? (
          <p>Loading...</p>
        ) : shops.length === 0 ? (
          <p className="text-muted">No shops found with status: {filter}</p>
        ) : (
          <div className="shops-grid">
            {shops.map((shop) => (
              <div key={shop._id} className="admin-shop-card">
                <div className="shop-info">
                  <h3>{shop.name}</h3>
                  <p className="shop-category">{shop.category}</p>
                  <p className="shop-owner">Owner: {shop.owner?.name}</p>
                  <p className="shop-address">{shop.address?.street}, Bahir Dar</p>
                  <p className="shop-desc">{shop.description.substring(0, 100)}...</p>
                </div>
                
                {filter === 'pending' && (
                  <div className="shop-actions">
                    <Button 
                      variant="primary" 
                      size="sm" 
                      onClick={() => handleApproval(shop._id, 'approved')}
                    >
                      Approve
                    </Button>
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      onClick={() => handleApproval(shop._id, 'rejected')}
                    >
                      Reject
                    </Button>
                  </div>
                )}
                
                {filter !== 'pending' && (
                  <div className={`status-indicator status-${shop.approvalStatus}`}>
                    {shop.approvalStatus}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;