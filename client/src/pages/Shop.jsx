import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { CATEGORIES } from '../constants.js';
import ProductCard from '../components/ProductCard.jsx';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || 'All';
  const sort = params.get('sort') || 'featured';
  const q = params.get('q') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api('/products?' + new URLSearchParams({ category, sort, q }))
      .then(setProducts)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [category, sort, q]);

  const update = (key, value, empty) => {
    const next = new URLSearchParams(params);
    if (value && value !== empty) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  return (
    <main className="section">
      <div className="titleRow">
        <h1 className="c h1">Shop</h1>
        <div className="line" />
      </div>

      <div className="toolbar">
        <div className="filters">
          {['All', ...CATEGORIES.map((c) => c.name)].map((f) => (
            <button key={f} className={'pill' + (category === f ? ' dark' : '')} onClick={() => update('category', f, 'All')}>
              {f}
            </button>
          ))}
        </div>
        <div className="filters">
          <input
            className="input small"
            type="search"
            placeholder="Search product..."
            value={q}
            onChange={(e) => update('q', e.target.value, '')}
          />
          <label className="c sort">
            Sort
            <select className="input small" value={sort} onChange={(e) => update('sort', e.target.value, 'featured')}>
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="newest">Newest</option>
            </select>
          </label>
        </div>
      </div>

      {error && <p className="err">{error}</p>}
      {loading ? (
        <p className="tag">Loading...</p>
      ) : (
        <div className="grid">
          {products.map((p) => <ProductCard key={p._id} p={p} button />)}
        </div>
      )}
      {!loading && !error && products.length === 0 && <p className="tag">No items found in this category.</p>}
    </main>
  );
}
