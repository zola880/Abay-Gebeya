// frontend/src/pages/shop/ShopList.jsx
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import productService from '../../services/productService';
import categoryService from '../../services/categoryService';
import ProductCard from '../../components/common/ProductCard';
import './ShopList.css';

const ShopList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || '';

  useEffect(() => {
    categoryService
      .getCategories()
      .then((d) => setCategories(d.data.categories))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = { limit: 24 };
        if (category) params.category = category;
        if (search) params.search = search;
        if (sort) params.sort = sort;
        const data = await productService.getProducts(params);
        setProducts(data.data.products);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [category, search, sort]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  };

  return (
    <div className="shoplist-container">
      <div className="shoplist-header">
        <h1>Browse the Marketplace</h1>
        <p className="text-muted">
          Every product below is sold by an approved local shop in Bahir Dar.
        </p>
      </div>

      <div className="shoplist-toolbar">
        <input
          type="search"
          className="search-input"
          placeholder="Search products... (press Enter)"
          defaultValue={search}
          onKeyDown={(e) => {
            if (e.key === 'Enter') updateParam('search', e.target.value);
          }}
        />
        <select
          className="filter-select"
          value={category}
          onChange={(e) => updateParam('category', e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
        <select
          className="filter-select"
          value={sort}
          onChange={(e) => updateParam('sort', e.target.value)}
        >
          <option value="">Newest First</option>
          <option value="price_asc">Price: Low → High</option>
          <option value="price_desc">Price: High → Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {loading ? (
        <p className="text-muted">Loading products...</p>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <h3>No products found</h3>
          <p className="text-muted">Try a different search or category.</p>
        </div>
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

export default ShopList;