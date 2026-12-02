import { createContext, useContext, useEffect, useState } from 'react';

const CartCtx = createContext(null);
export const useCart = () => useContext(CartCtx);

const KEY = 'budolz_cart';
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  const add = (p) =>
    setItems((cur) => {
      const found = cur.find((i) => i.productId === p._id);
      if (found) {
        return cur.map((i) => (i.productId === p._id ? { ...i, stock: p.stock, qty: Math.min(i.qty + 1, p.stock) } : i));
      }
      return [...cur, { productId: p._id, name: p.name, price: p.price, image: p.image, stock: p.stock, qty: 1 }];
    });

  const setQty = (id, qty) =>
    setItems((cur) => cur.map((i) => (i.productId === id ? { ...i, qty: Math.max(1, Math.min(qty, i.stock)) } : i)));

  const remove = (id) => setItems((cur) => cur.filter((i) => i.productId !== id));
  const clear = () => setItems([]);

  const count = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.qty * i.price, 0);

  return <CartCtx.Provider value={{ items, add, setQty, remove, clear, count, total }}>{children}</CartCtx.Provider>;
}
