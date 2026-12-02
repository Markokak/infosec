import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <span className="c fbrand">BUDOLZ</span>
      <div className="c flinks">
        <Link to="/shop">Shop</Link>
        <Link to="/categories">Categories</Link>
        <Link to="/signin">Sign in</Link>
      </div>
      <span className="copy">© BUDOLZ</span>
    </footer>
  );
}
