import { useEffect, useState } from 'react';
import { api, fmtDate, peso } from '../api.js';

export default function MyOrders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/orders/mine').then(setOrders).catch((e) => setError(e.message));
  }, []);

  return (
    <main className="section">
      <div className="titleRow">
        <h1 className="c h1">My orders</h1>
        <div className="line" />
      </div>
      {error && <p className="err">{error}</p>}
      {orders === null && !error && <p className="tag">Loading...</p>}
      {orders && orders.length === 0 && <p className="tag">You haven't placed any orders yet.</p>}

      <div className="orderList">
        {orders &&
          orders.map((o) => (
            <div key={o._id} className="orderCard">
              <div className="orderHead">
                <span className="c name">#{o._id.slice(-6)} · {fmtDate(o.createdAt)}</span>
                <span className={'status st-' + o.status + ' c'}>{o.status}</span>
              </div>
              <ul className="orderItems">
                {o.items.map((it, i) => (
                  <li key={i}>{it.qty} × {it.name} <span className="muted">({peso(it.price)})</span></li>
                ))}
              </ul>
              <div className="totalRow">
                <span className="c name">Total</span>
                <span className="c price">{peso(o.total)}</span>
              </div>
            </div>
          ))}
      </div>
    </main>
  );
}
