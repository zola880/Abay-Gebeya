// frontend/src/pages/shop/ShopList.jsx
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import productService from '../../services/productService';
import categoryService from '../../services/categoryService';
import ProductCard from '../../components/common/ProductCard';
import './ShopList.css';

const PAGE_SIZE = 24;

const SORTS = [
  { value: '', label: 'Newest first' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
];

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
  </svg>
);

const ShopList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || '';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState(search);
  const inputRef = useRef(null);

  // "Load more" grows the limit; it resets automatically when filters change
  const filterKey = `${category}|${search}|${sort}`;
  const [paging, setPaging] = useState({ key: filterKey, limit: PAGE_SIZE });
  const limit = paging.key === filterKey ? paging.limit : PAGE_SIZE;
  const isFirstPage = limit === PAGE_SIZE;

  const updateParam = (key, value) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, { replace: key === 'search' });
  };

  const clearAll = () => { setQuery(''); setSearchParams({}); };

  useEffect(() => {
    categoryService
      .getCategories()
      .then((d) => setCategories(d?.data?.categories || []))
      .catch((err) => console.error('Failed to load categories:', err));
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(false);
    const params = { limit };
    if (category) params.category = category;
    if (search) params.search = search;
    if (sort) params.sort = sort;

    productService
      .getProducts(params)
      .then((d) => { if (alive) setProducts(d?.data?.products || []); })
      .catch((err) => { console.error(err); if (alive) setError(true); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [category, search, sort, limit]);

  // Keep the box in sync when the search changes from outside (e.g. the navbar),
  // but never overwrite what the person is typing right now.
  useEffect(() => {
    if (document.activeElement !== inputRef.current) setQuery(search);
  }, [search]);

  // Search as you type (after a short pause)
  useEffect(() => {
    const q = query.trim();
    if (q === search) return undefined;
    const t = setTimeout(() => updateParam('search', q), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const activeCategory = categories.find((c) => c._id === category);
  const hasMore = products.length >= limit;
  const hasFilters = Boolean(category || search || sort);
  const showSkeleton = loading && isFirstPage;

  return (
    <div className="sl-page">
      {/* ---------- Header ---------- */}
      <header className="sl-header">
        <nav className="sl-crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link><span aria-hidden="true">/</span><span>Shop</span>
        </nav>
        <h1>{activeCategory ? activeCategory.name : 'Browse the Marketplace'}</h1>
        <p>Every product here is sold by an approved local shop in Bahir Dar.</p>
      </header>

      <div className="sl-layout">
        {/* ---------- Category sidebar (chips on mobile) ---------- */}
        <aside className="sl-side" aria-label="Categories">
          <h2 className="sl-side-title">Categories</h2>
          <ul className="sl-cats">
            <li>
              <button
                type="button"
                className={`sl-cat ${!category ? 'active' : ''}`}
                aria-pressed={!category}
                onClick={() => updateParam('category', '')}
              >
                <span className="sl-cat-icon" aria-hidden="true">🛍️</span> All products
              </button>
            </li>
            {categories.map((c) => (
              <li key={c._id}>
                <button
                  type="button"
                  className={`sl-cat ${category === c._id ? 'active' : ''}`}
                  aria-pressed={category === c._id}
                  onClick={() => updateParam('category', c._id)}
                >
                  <span className="sl-cat-icon" aria-hidden="true">{c.icon || '📦'}</span> {c.name}
                </button>
              </li>
            ))}
          </ul>

          <div className="sl-side-card">
            <strong>Own a shop in Bahir Dar?</strong>
            <p>Sell to the whole city from one storefront.</p>
            <Link to="/register">Open a shop</Link>
          </div>
        </aside>

        {/* ---------- Results ---------- */}
        <section className="sl-main" aria-label="Products">
          <div className="sl-toolbar">
            <form className="sl-search" role="search" onSubmit={(e) => { e.preventDefault(); updateParam('search', query.trim()); }}>
              <span className="sl-search-icon"><SearchIcon /></span>
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products"
                aria-label="Search products"
              />
            </form>

            <label className="sl-sort">
              <span>Sort by</span>
              <select value={sort} onChange={(e) => updateParam('sort', e.target.value)}>
                {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </label>
          </div>

          <div className="sl-meta">
            <span className="sl-count" aria-live="polite">
              {showSkeleton ? 'Loading products…' : `${products.length}${hasMore ? '+' : ''} product${products.length === 1 ? '' : 's'}`}
            </span>
            {activeCategory && (
              <button type="button" className="sl-chip" onClick={() => updateParam('category', '')}>
                {activeCategory.name} <span aria-label="Remove category filter">×</span>
              </button>
            )}
            {search && (
              <button type="button" className="sl-chip" onClick={() => { setQuery(''); updateParam('search', ''); }}>
                “{search}” <span aria-label="Remove search">×</span>
              </button>
            )}
            {hasFilters && (
              <button type="button" className="sl-clear" onClick={clearAll}>Clear all</button>
            )}
          </div>

          {showSkeleton ? (
            <div className="sl-grid" aria-hidden="true">
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="sl-skel">
                  <span className="sk-img" /><span className="sk-line" /><span className="sk-line short" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="sl-empty">
              <span className="sl-empty-icon" aria-hidden="true">⚠️</span>
              <h3>Products could not be loaded</h3>
              <p>Check your connection and try again.</p>
              <button type="button" className="sl-btn" onClick={() => window.location.reload()}>Reload page</button>
            </div>
          ) : products.length === 0 ? (
            <div className="sl-empty">
              <span className="sl-empty-icon" aria-hidden="true">🔍</span>
              <h3>No products match</h3>
              <p>Try another search word or pick a different category.</p>
              {hasFilters && <button type="button" className="sl-btn" onClick={clearAll}>Show all products</button>}
            </div>
          ) : (
            <>
              <div className={`sl-grid ${loading ? 'is-updating' : ''}`}>
                {products.map((p) => <ProductCard key={p._id} product={p} />)}
              </div>
              {hasMore && (
                <div className="sl-more">
                  <button
                    type="button"
                    className="sl-btn outline"
                    disabled={loading}
                    onClick={() => setPaging({ key: filterKey, limit: limit + PAGE_SIZE })}
                  >
                    {loading ? 'Loading…' : 'Load more products'}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default ShopList;