import { Fragment, useEffect, useState } from 'react';
import { api, fmtDate, peso } from '../../api.js';
import { ORDER_STATUSES } from '../../constants.js';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState('');

  const load = () => api('/orders').then(setOrders).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const changeStatus = async (o, status) => {
    setError('');
    try {
      const updated = await api(`/orders/${o._id}/status`, { method: 'PUT', body: { status } });
      setOrders((list) => list.map((x) => (x._id === o._id ? updated : x)));
    } catch (err) {
      setError(err.message);
    }
  };

  const del = async (o) => {
    if (!window.confirm(`Delete order #${o._id.slice(-6)}?`)) return;
    try {
      await api('/orders/' + o._id, { method: 'DELETE' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <h1 className="c h1s">Orders</h1>
      {error && <p className="err">{error}</p>}

      <div className="tableWrap">
        <table>
          <thead>
            <tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {orders.length === 0 && <tr><td colSpan="6">No orders yet.</td></tr>}
            {orders.map((o) => (
              <Fragment key={o._id}>
                <tr>
                  <td>#{o._id.slice(-6)}</td>
                  <td>{o.user ? o.user.name : 'Deleted user'}<div className="muted">{o.user?.email}</div></td>
                  <td>{fmtDate(o.createdAt)}</td>
                  <td>{peso(o.total)}</td>
                  <td>
                    <select
                      className="input small"
                      value={o.status}
                      disabled={o.status === 'cancelled'}
                      onChange={(e) => changeStatus(o, e.target.value)}
                    >
                      {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td>
                    <div className="actions">
                      <button className="pill mini" onClick={() => setOpen(open === o._id ? null : o._id)}>
                        {open === o._id ? 'Hide' : 'View'}
                      </button>
                      <button className="pill mini danger" onClick={() => del(o)}>Delete</button>
                    </div>
                  </td>
                </tr>
                {open === o._id && (
                  <tr>
                    <td colSpan="6" className="detail">
                      <strong>Ship to:</strong> {o.shipping.fullName}, {o.shipping.phone}, {o.shipping.address}
                      <ul className="orderItems">
                        {o.items.map((it, i) => (
                          <li key={i}>{it.qty} × {it.name} <span className="muted">({peso(it.price)})</span></li>
                        ))}
                      </ul>
                      <span className="muted">{o.paymentMethod}</span>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
