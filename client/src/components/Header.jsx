import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { useCart } from '../CartContext.jsx';

const cls = ({ isActive }) => 'pill' + (isActive ? ' active' : '');

export default function Header() {
  const { user, logout } = useAuth();
  const { count } = useCart();

  return (
    <header className="header">
      <Link to="/" className="logo" aria-label="BUDOLZ home">
        <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
          <path d="M6 6 L34 34 M34 6 L6 34" stroke="#3ddc5a" strokeWidth="9" strokeLinecap="round" />
        </svg>
        <span className="c">BUDOLZ</span>
      </Link>

      <nav className="nav">
        <NavLink end to="/" className={cls}>Home</NavLink>
        <NavLink to="/shop" className={cls}>Shop</NavLink>
        <NavLink to="/categories" className={cls}>Categories</NavLink>

        <Link to="/cart" className="cart" aria-label="Cart">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0a0a0a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 3h3l2.5 12h11l2-8H6" />
            <circle cx="9" cy="20" r="1.5" />
            <circle cx="17" cy="20" r="1.5" />
          </svg>
          {count > 0 && <span key={count} className="badge">{count}</span>}
        </Link>

        {user ? (
          <>
            <NavLink to="/account" className={cls}>My account</NavLink>
            {user.role === 'admin' ? (
              <NavLink to="/admin" className={cls}>Admin</NavLink>
            ) : (
              <NavLink to="/orders" className={cls}>My orders</NavLink>
            )}
            <button className="pill" onClick={logout}>Logout</button>
          </>
        ) : (
          <NavLink to="/signin" className={cls}>Sign in</NavLink>
        )}
      </nav>
    </header>
  );
}
