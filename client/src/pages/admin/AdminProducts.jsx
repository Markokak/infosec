import { useEffect, useState } from 'react';
import { api, peso } from '../../api.js';
import { CATEGORIES } from '../../constants.js';
import ProductImage from '../../components/ProductImage.jsx';

const EMPTY = { name: '', price: '', stock: '', image: '', description: '', categories: [] };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null); // null | 'new' | product
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  const load = () => api('/products').then(setProducts).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const openNew = () => {
    setForm(EMPTY);
    setFormError('');
    setEditing('new');
  };

  const openEdit = (p) => {
    setForm({
      name: p.name,
      price: p.price,
      stock: p.stock,
      image: p.image,
      description: p.description || '',
      categories: p.categories || [],
    });
    setFormError('');
    setEditing(p);
  };

  const toggleCat = (name) =>
    setForm({
      ...form,
      categories: form.categories.includes(name)
        ? form.categories.filter((c) => c !== name)
        : [...form.categories, name],
    });

  const save = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      if (editing === 'new') await api('/products', { method: 'POST', body: form });
      else await api('/products/' + editing._id, { method: 'PUT', body: form });
      setEditing(null);
      load();
    } catch (err) {
      setFormError(err.message);
    }
  };

  const del = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    try {
      await api('/products/' + p._id, { method: 'DELETE' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div className="adminHead">
        <h1 className="c h1s">Products</h1>
        <button className="btn green mini" onClick={openNew}>+ Add product</button>
      </div>
      {error && <p className="err">{error}</p>}

      <div className="tableWrap">
        <table>
          <thead>
            <tr><th>Image</th><th>Name</th><th>Price</th><th>Stock</th><th>Categories</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {products.length === 0 && <tr><td colSpan="6">No products yet. Click "+ Add product" to get started.</td></tr>}
            {products.map((p) => (
              <tr key={p._id}>
                <td><ProductImage name={p.image} alt={p.name} className="thumb" /></td>
                <td>{p.name}<div className="muted">{p.image}</div></td>
                <td>{peso(p.price)}</td>
                <td>{p.stock}</td>
                <td>{p.categories.join(', ')}</td>
                <td>
                  <div className="actions">
                    <button className="pill mini" onClick={() => openEdit(p)}>Edit</button>
                    <button className="pill mini danger" onClick={() => del(p)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="overlay" onClick={() => setEditing(null)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <h2 className="c h2s">{editing === 'new' ? 'Add product' : 'Edit product'}</h2>

            <label className="c lab">Name
              <input className="input" value={form.name} onChange={set('name')} required />
            </label>
            <div className="two">
              <label className="c lab">Price (₱)
                <input className="input" type="number" min="0" step="0.01" value={form.price} onChange={set('price')} required />
              </label>
              <label className="c lab">Stock
                <input className="input" type="number" min="0" step="1" value={form.stock} onChange={set('stock')} required />
              </label>
            </div>
            <label className="c lab">Image filename
              <input className="input" placeholder="tshirt.png" value={form.image} onChange={set('image')} />
              <span className="hint">Save the image in client/public/images/ using the same filename. You can also use a full URL.</span>
            </label>
            <label className="c lab">Description
              <textarea className="input" rows={3} value={form.description} onChange={set('description')} />
            </label>

            <div className="c lab">Categories
              <div className="checks">
                {CATEGORIES.map((c) => (
                  <label key={c.name} className="check">
                    <input type="checkbox" checked={form.categories.includes(c.name)} onChange={() => toggleCat(c.name)} />
                    {c.name}
                  </label>
                ))}
              </div>
            </div>

            {formError && <p className="err">{formError}</p>}
            <div className="btns">
              <button type="submit" className="btn green">Save</button>
              <button type="button" className="btn outline" onClick={() => setEditing(null)}>Cancel</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
