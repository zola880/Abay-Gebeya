// frontend/src/dashboard/shop/ShopProducts.jsx
import { useState, useEffect } from 'react';
import productService from '../../services/productService';
import categoryService from '../../services/categoryService';
import Button from '../../components/common/Button';
import './ShopProducts.css';

const ShopProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    price: '',
    stock: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [prodData, catData] = await Promise.all([
        productService.getMyProducts(),
        categoryService.getCategories()
      ]);
      setProducts(prodData.data.products);
      setCategories(catData.data.categories);
      if (catData.data.categories.length > 0) {
        setFormData(prev => ({ ...prev, category: catData.data.categories[0]._id }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await productService.createProduct(formData);
      setShowForm(false);
      setFormData({ name: '', description: '', category: categories[0]?._id || '', price: '', stock: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add product');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await productService.deleteProduct(id);
      fetchData();
    } catch (err) {
      alert('Failed to delete');
    }
  };

  return (
    <div className="shop-products-container">
      <div className="products-header">
        <h2>My Products</h2>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Product'}
        </Button>
      </div>

      {showForm && (
        <div className="product-form-card">
          <h3>Add New Product</h3>
          <form onSubmit={handleSubmit} className="product-form">
            <div className="form-group">
              <label>Product Name</label>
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
                rows="3"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              ></textarea>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Category</label>
                <select 
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                >
                  {categories.map(c => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Price (ETB)</label>
                <input 
                  type="number" 
                  required 
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Stock</label>
                <input 
                  type="number" 
                  required 
                  min="0"
                  value={formData.stock}
                  onChange={(e) => setFormData({...formData, stock: e.target.value})}
                />
              </div>
            </div>
            <Button type="submit" variant="primary" fullWidth>Save Product</Button>
          </form>
        </div>
      )}

      <div className="products-table-container">
        {loading ? (
          <p>Loading...</p>
        ) : products.length === 0 ? (
          <p className="text-muted">No products yet. Add your first product!</p>
        ) : (
          <table className="products-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p._id}>
                  <td className="product-cell">
                    <strong>{p.name}</strong>
                    <span className="text-muted">{p.description.substring(0, 50)}...</span>
                  </td>
                  <td>{p.category?.name}</td>
                  <td>ETB {p.price}</td>
                  <td>
                    <span className={p.stock < 5 ? 'text-error' : ''}>{p.stock}</span>
                  </td>
                  <td>
                    <span className={`status-dot ${p.isAvailable ? 'active' : 'inactive'}`}></span>
                    {p.isAvailable ? 'Active' : 'Hidden'}
                  </td>
                  <td>
                    <button className="action-btn delete" onClick={() => handleDelete(p._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ShopProducts;