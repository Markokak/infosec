import { Link } from 'react-router-dom';
import { CATEGORIES } from '../constants.js';

export default function Categories() {
  return (
    <main className="section">
      <div className="titleRow">
        <h1 className="c h1">Categories</h1>
        <div className="line" />
      </div>
      <div className="catGrid">
        {CATEGORIES.map((c, i) => (
          <Link
            key={c.name}
            to={'/shop?category=' + encodeURIComponent(c.name)}
            className="tile"
            style={{ background: i === 0 || i === 3 ? '#3ddc5a' : '#fff' }}
          >
            <div className="tileTop">
              <span className="c">{String(i + 1).padStart(2, '0')}</span>
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#0a0a0a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
            </div>
            <div>
              <div className="c tileName">{c.name}</div>
              <div className="tileDesc">{c.desc}</div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
