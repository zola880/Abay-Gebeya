// frontend/src/pages/shop/ShopDetail.jsx
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import shopService from '../../services/shopService';
import ProductCard from '../../components/common/ProductCard';
import './ShopDetail.css';

const ShopDetail = () => {
  const { id } = useParams();
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchShop = async () => {
      try {
        const data = await shopService.getShopById(id);
        setShop(data.data.shop);
        setProducts(data.data.products);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchShop();
  }, [id]);

  if (loading) {
    return <div className="shopdetail-container"><p>Loading shop...</p></div>;
  }

  if (!shop) {
    return (
      <div className="shopdetail-container">
        <h2>Shop not found</h2>
        <Link to="/shop" className="text-gold">Back to marketplace</Link>
      </div>
    );
  }

  return (
    <div className="shopdetail-container">
      <header className="shopdetail-header">
        <div className="shop-logo-circle">{shop.name.charAt(0)}</div>
        <div>
          <h1>{shop.name}</h1>
          <p className="shop-cat">{shop.category}</p>
          <p className="shop-addr">📍 {shop.address?.street}, Bahir Dar</p>
        </div>
        <div className="shop-rating">★ {shop.rating || 0}</div>
      </header>

      <p className="shop-desc">{shop.description}</p>

      <h2 className="products-title">Products from {shop.name}</h2>
      {products.length === 0 ? (
        <p className="text-muted">This shop has no available products yet.</p>
      ) : (
        <div className="products-grid">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ShopDetail;