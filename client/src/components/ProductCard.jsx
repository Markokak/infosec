import { useEffect, useRef, useState } from 'react';
import { useCart } from '../CartContext.jsx';
import { peso } from '../api.js';
import ProductImage from './ProductImage.jsx';

export default function ProductCard({ p, button = false }) {
  const { add } = useCart();
  const soldOut = p.stock <= 0;
  const [feedback, setFeedback] = useState('idle');
  const feedbackTimer = useRef(null);

  useEffect(() => () => window.clearTimeout(feedbackTimer.current), []);

  const addToCart = () => {
    if (feedback === 'adding') return;
    window.clearTimeout(feedbackTimer.current);
    add(p);
    setFeedback('adding');
    feedbackTimer.current = window.setTimeout(() => {
      setFeedback('added');
      feedbackTimer.current = window.setTimeout(() => setFeedback('idle'), 1100);
    }, 250);
  };

  return (
    <div className="card">
      <div className="imgbox">
        <ProductImage name={p.image} alt={p.name} />
        {soldOut && <span className="sold c">Sold out</span>}
      </div>
      <div className="row">
        <span className="c name">{p.name}</span>
        <span className="c price">{peso(p.price)}</span>
      </div>
      {button && (
        <button
          type="button"
          className={'btn green' + (feedback === 'adding' ? ' is-adding' : '') + (feedback === 'added' ? ' is-added' : '')}
          disabled={soldOut || feedback === 'adding'}
          onClick={addToCart}
          aria-live="polite"
        >
          {feedback === 'adding' && <span className="addSpinner" aria-hidden="true" />}
          {soldOut ? 'Sold out' : feedback === 'adding' ? 'Adding...' : feedback === 'added' ? 'Added to cart!' : 'Add to cart'}
        </button>
      )}
    </div>
  );
}
