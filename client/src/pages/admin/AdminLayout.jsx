import { Link, NavLink, Outlet } from 'react-router-dom';

const cls = ({ isActive }) => 'pill' + (isActive ? ' active' : '');

export default function AdminLayout() {
  return (
    <div className="admin">
      <aside className="side">
        <div className="c sideTitle">Admin panel</div>
        <NavLink end to="/admin" className={cls}>Dashboard</NavLink>
        <NavLink to="/admin/products" className={cls}>Products</NavLink>
        <NavLink to="/admin/orders" className={cls}>Orders</NavLink>
        <NavLink to="/admin/users" className={cls}>Users</NavLink>
        <Link to="/" className="pill">View store</Link>
      </aside>
      <section className="adminMain">
        <Outlet />
      </section>
    </div>
  );
}
