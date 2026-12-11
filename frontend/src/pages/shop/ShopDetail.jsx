// frontend/src/pages/shop/ShopDetail.jsx
import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import shopService from '../../services/shopService';
import ProductCard from '../../components/common/ProductCard';
import './ShopDetail.css';

const PinIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21s-7-6.1-7-11a7 7 0 1 1 14 0c0 4.9-7 11-7 11z" /><circle cx="12" cy="10" r="2.6" />
  </svg>
);
const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
  </svg>
);
const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
  </svg>
);
const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3 5 6v5c0 4.4 3 8.4 7 10 4-1.6 7-5.6 7-10V6l-7-3z" /><path d="m9 11.5 2.2 2.2L15.5 9" />
  </svg>
);

const Stars = ({ value }) => {
  const full = Math.round(value);
  return (
    <span className="sd-stars" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= full ? 'on' : ''}>★</i>)}
    </span>
  );
};

const SORTS = [
  { value: '', label: 'Featured' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'name', label: 'Name A–Z' },
];

const hideOnError = (e) => { e.currentTarget.style.display = 'none'; };

const ShopDetail = () => {
  const { id } = useParams();
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('');

  useEffect(() => {
    let alive = true;
    setLoading(true);
    shopService
      .getShopById(id)
      .then((d) => {
        if (!alive) return;
        setShop(d?.data?.shop || null);
        setProducts(d?.data?.products || []);
      })
      .catch((err) => { console.error(err); if (alive) setShop(null); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [id]);

  // Search and sort inside this shop, no extra request
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? products.filter((p) => p.name?.toLowerCase().includes(q)) : [...products];
    if (sort === 'price_asc') list.sort((a, b) => (a.price || 0) - (b.price || 0));
    if (sort === 'price_desc') list.sort((a, b) => (b.price || 0) - (a.price || 0));
    if (sort === 'name') list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    return list;
  }, [products, query, sort]);

  if (loading) {
    return (
      <div className="sd-page" aria-busy="true">
        <div className="sd-hero skeleton" />
        <div className="sd-grid">
          {Array.from({ length: 4 }, (_, i) => <div key={i} className="sd-skel" />)}
        </div>
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="sd-page">
        <div className="sd-empty">
          <span className="sd-empty-icon" aria-hidden="true">🏪</span>
          <h2>This shop could not be found</h2>
          <p>It may have closed or the link may be wrong.</p>
          <Link to="/stores" className="sd-btn">Browse all shops</Link>
        </div>
      </div>
    );
  }

  const categoryName = typeof shop.category === 'object' ? shop.category?.name : shop.category;
  const rating = Number(shop.rating) || 0;
  const street = shop.address?.street;
  const phone = shop.phone || shop.contactPhone;

  return (
    <div className="sd-page">
      <nav className="sd-crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link><span aria-hidden="true">/</span>
        <Link to="/stores">Shops</Link><span aria-hidden="true">/</span>
        <span>{shop.name}</span>
      </nav>

      {/* ---------- Shop hero ---------- */}
      <header className="sd-hero">
        <div className="sd-cover">
          {shop.coverImage && <img src={shop.coverImage} alt="" onError={hideOnError} />}
        </div>

        <div className="sd-hero-body">
          <div className="sd-logo">
            {shop.logo
              ? <img src={shop.logo} alt="" onError={hideOnError} />
              : <span>{shop.name.charAt(0).toUpperCase()}</span>}
          </div>

          <div className="sd-id">
            <div className="sd-title-row">
              <h1>{shop.name}</h1>
              <span className="sd-verified"><CheckIcon /> Verified shop</span>
            </div>
            <div className="sd-facts">
              {categoryName && <span className="sd-cat">{categoryName}</span>}
              <span className="sd-fact"><PinIcon /> {street ? `${street}, Bahir Dar` : 'Bahir Dar'}</span>
              {phone && <a className="sd-fact" href={`tel:${phone}`}><PhoneIcon /> {phone}</a>}
            </div>
          </div>

          <div className="sd-stats">
            <div className="sd-stat">
              <strong>{rating ? rating.toFixed(1) : 'New'}</strong>
              {rating > 0 && <Stars value={rating} />}
              <small>{rating ? 'Shop rating' : 'No ratings yet'}</small>
            </div>
            <div className="sd-stat">
              <strong>{products.length}</strong>
              <small>Product{products.length === 1 ? '' : 's'}</small>
            </div>
          </div>
        </div>

        {shop.description && <p className="sd-desc">{shop.description}</p>}
      </header>

      {/* ---------- Products ---------- */}
      <section aria-labelledby="sd-products-title">
        <div className="sd-section-head">
          <h2 id="sd-products-title">Products from {shop.name}</h2>
          {products.length > 0 && (
            <div className="sd-tools">
              <label className="sd-search">
                <SearchIcon />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search in ${shop.name}`}
                  aria-label={`Search products in ${shop.name}`}
                />
              </label>
              <label className="sd-sort">
                <span className="sr-only">Sort products</span>
                <select value={sort} onChange={(e) => setSort(e.target.value)}>
                  {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </label>
            </div>
          )}
        </div>

        {products.length === 0 ? (
          <div className="sd-empty">
            <span className="sd-empty-icon" aria-hidden="true">📦</span>
            <h3>No products yet</h3>
            <p>{shop.name} hasn’t listed any products. Check back soon.</p>
            <Link to="/shop" className="sd-btn">Browse the marketplace</Link>
          </div>
        ) : visible.length === 0 ? (
          <div className="sd-empty">
            <span className="sd-empty-icon" aria-hidden="true">🔍</span>
            <h3>Nothing matches “{query}”</h3>
            <p>Try a different word.</p>
            <button type="button" className="sd-btn" onClick={() => setQuery('')}>Show all products</button>
          </div>
        ) : (
          <div className="sd-grid">
            {visible.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </section>
    </div>
  );
};

export default ShopDetail;