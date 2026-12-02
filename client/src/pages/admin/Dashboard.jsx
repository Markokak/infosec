import { useEffect, useState } from 'react';
import { api, fmtDate, peso } from '../../api.js';

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/stats').then(setS).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="err">{error}</p>;
  if (!s) return <p className="tag">Loading...</p>;

  return (
    <>
      <h1 className="c h1s">Dashboard</h1>

      <div className="stats">
        <div className="stat green"><div className="c label">Total sales</div><div className="num">{peso(s.sales)}</div></div>
        <div className="stat"><div className="c label">Orders</div><div className="num">{s.orders}</div></div>
        <div className="stat"><div className="c label">Pending orders</div><div className="num">{s.pending}</div></div>
        <div className="stat"><div className="c label">Products</div><div className="num">{s.products}</div></div>
        <div className="stat"><div className="c label">Users</div><div className="num">{s.users}</div></div>
      </div>

      <h2 className="c h2s">Low stock (5 or less)</h2>
      <div className="tableWrap">
        <table>
          <thead><tr><th>Product</th><th>Stock</th></tr></thead>
          <tbody>
            {s.lowStock.length === 0 && <tr><td colSpan="2">All products are well stocked.</td></tr>}
            {s.lowStock.map((p) => (
              <tr key={p._id}><td>{p.name}</td><td>{p.stock}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="c h2s">Recent orders</h2>
      <div className="tableWrap">
        <table>
          <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            {s.recentOrders.length === 0 && <tr><td colSpan="5">No orders yet.</td></tr>}
            {s.recentOrders.map((o) => (
              <tr key={o._id}>
                <td>#{o._id.slice(-6)}</td>
                <td>{o.user ? o.user.name : 'Deleted user'}</td>
                <td>{fmtDate(o.createdAt)}</td>
                <td>{peso(o.total)}</td>
                <td><span className={'status st-' + o.status + ' c'}>{o.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
