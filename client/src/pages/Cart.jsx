import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, peso } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { useCart } from '../CartContext.jsx';
import ProductImage from '../components/ProductImage.jsx';

export default function Cart() {
  const { user } = useAuth();
  const { items, setQty, remove, clear, total } = useCart();
  const [shipping, setShipping] = useState({ fullName: user?.name || '', phone: '', address: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  // After a page refresh the user loads a moment later, so fill the name in once it's known
  useEffect(() => {
    if (user) setShipping((s) => (s.fullName ? s : { ...s, fullName: user.name }));
  }, [user]);

  const set = (k) => (e) => setShipping({ ...shipping, [k]: e.target.value });

  const placeOrder = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/orders', {
        method: 'POST',
        body: { items: items.map((i) => ({ productId: i.productId, qty: i.qty })), shipping },
      });
      clear();
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <main className="section">
        <h1 className="c h1">Order placed!</h1>
        <p className="tag">Thank you for your order! Payment is due on delivery. Track its status under My Orders.</p>
        <div className="btns">
          <Link className="btn green" to="/orders">View my orders</Link>
          <Link className="btn outline" to="/shop">Keep shopping</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="section">
      <div className="titleRow">
        <h1 className="c h1">Your cart</h1>
        <div className="line" />
      </div>

      {items.length === 0 ? (
        <>
          <p className="tag">Your cart is empty.</p>
          <div><Link className="btn black" to="/shop">Go to shop</Link></div>
        </>
      ) : (
        <div className="cartLayout">
          <div className="cartList">
            {items.map((i) => (
              <div key={i.productId} className="cartRow">
                <ProductImage name={i.image} alt={i.name} className="cartImg" />
                <div className="cartInfo">
                  <span className="c name">{i.name}</span>
                  <span className="c price">{peso(i.price)}</span>
                </div>
                <div className="qty">
                  <button type="button" className="pill mini" onClick={() => setQty(i.productId, i.qty - 1)} aria-label="Less">−</button>
                  <span className="c name">{i.qty}</span>
                  <button type="button" className="pill mini" onClick={() => setQty(i.productId, i.qty + 1)} aria-label="More">+</button>
                </div>
                <button type="button" className="pill mini" onClick={() => remove(i.productId)}>Remove</button>
              </div>
            ))}
          </div>

          <form className="checkout" onSubmit={placeOrder}>
            <h2 className="c h2s">Checkout</h2>
            <div className="totalRow">
              <span className="c name">Total</span>
              <span className="c price">{peso(total)}</span>
            </div>

            {!user ? (
              <>
                <p className="tag">Sign in to place your order.</p>
                <Link className="btn green full" to="/signin" state={{ from: '/cart' }}>Sign in</Link>
              </>
            ) : (
              <>
                <label className="c lab">Full name
                  <input className="input" value={shipping.fullName} onChange={set('fullName')} required />
                </label>
                <label className="c lab">Phone
                  <input className="input" value={shipping.phone} onChange={set('phone')} required />
                </label>
                <label className="c lab">Address
                  <textarea className="input" rows={3} value={shipping.address} onChange={set('address')} required />
                </label>
                <p className="tag">Payment: Cash on Delivery</p>
                {error && <p className="err">{error}</p>}
                <button className="btn green full" disabled={busy}>{busy ? 'Placing order...' : 'Place order'}</button>
              </>
            )}
          </form>
        </div>
      )}
    </main>
  );
}
