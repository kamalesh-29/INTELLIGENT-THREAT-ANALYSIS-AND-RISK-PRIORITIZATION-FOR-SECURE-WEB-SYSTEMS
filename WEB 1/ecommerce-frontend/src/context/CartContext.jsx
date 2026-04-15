import { createContext, useState, useEffect } from "react";

export const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("cart", JSON.stringify(cart));
    } catch {}
  }, [cart]);

  const getCartKey = (product) => {
    if (product?.id !== undefined && product?.id !== null && String(product.id).trim() !== "") {
      return `id:${product.id}`;
    }
    const name = (product?.name || "item").toLowerCase().trim();
    const price = Number(product?.price || 0);
    return `np:${name}:${price}`;
  };

  const addToCart = (product) => {
    setCart((prev) => {
      const key = getCartKey(product);
      const normalized = { ...product, cartKey: key, quantity: product?.quantity || 1 };
      const idx = prev.findIndex((p) => (p.cartKey || getCartKey(p)) === key);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: (next[idx].quantity || 1) + 1 };
        return next;
      }
      return [...prev, normalized];
    });
  };

  const clearCart = () => {
    setCart([]);
  };

  const removeFromCart = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const updateQuantity = (index, qty) => {
    setCart((prev) => {
      const next = [...prev];
      if (!next[index]) return prev;
      next[index] = { ...next[index], quantity: qty };
      return next.filter((p) => p.quantity > 0);
    });
  };

  const total = cart.reduce((s, p) => s + (Number(p.price) || 0) * (p.quantity || 1), 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, clearCart, removeFromCart, updateQuantity, total }}>
      {children}
    </CartContext.Provider>
  );
}