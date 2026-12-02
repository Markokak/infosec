import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import ProductImage from '../components/ProductImage.jsx';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/products?category=Essentials')
      .then((list) => setProducts(list.slice(0, 4)))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <main>
      <section className="hero">
        <div className="heroText">
          <h1 className="c big">Everything you need. Maybe a little more.</h1>
          <p className="tag">Find great deals and check out fast. Everything you need is right here at BUDOLZ.</p>
          <div className="btns">
            <Link to="/shop" className="btn black">Shop now</Link>
            <Link to="/categories" className="btn outline">Browse categories</Link>
          </div>
        </div>
        <div className="heroImg">
          <ProductImage name="hero.png" alt="BUDOLZ featured" />
        </div>
      </section>

      <section className="section">
        <div className="titleRow">
          <h2 className="c h2">Essentials</h2>
          <div className="line" />
        </div>
        <div className="tabRow">
          <span className="c tab">All items</span>
          <div className="purple" />
        </div>
        {error && <p className="err">{error}</p>}
        <div className="grid">
          {products.map((p) => <ProductCard key={p._id} p={p} />)}
        </div>
        {!error && products.length === 0 && <p className="tag">No products yet. (Admin: run "npm run seed" or add products in Admin &gt; Products.)</p>}
      </section>

      <section className="promo">
        <h2 className="c promoText">Great deals, free shipping on orders of ₱999 or more</h2>
        <Link to="/shop?category=Deals" className="btn black">Grab the deal</Link>
      </section>
    </main>
  );
}
