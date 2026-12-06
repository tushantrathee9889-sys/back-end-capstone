import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [cartItems, setCartItems] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loadingCart, setLoadingCart] = useState(false);

  const fetchCartAndWishlist = useCallback(async () => {
    if (!user) {
      setCartItems([]);
      setWishlist([]);
      return;
    }
    setLoadingCart(true);
    try {
      const [cartRes, wishRes] = await Promise.all([api.get('/cart'), api.get('/wishlist')]);
      setCartItems(cartRes.data.cart?.items || []);
      setWishlist(wishRes.data.products || []);
    } catch {
      // handled gracefully
    } finally {
      setLoadingCart(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCartAndWishlist();
  }, [fetchCartAndWishlist]);

  const addToCart = async (productId, quantity = 1, selectedVariant = {}) => {
    if (!user) {
      showToast('Please log in to add items to your cart', 'error');
      return false;
    }
    try {
      const { data } = await api.post('/cart', { productId, quantity, selectedVariant });
      setCartItems(data.cart?.items || []);
      showToast('Added to cart');
      return true;
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not add to cart', 'error');
      return false;
    }
  };

  const updateCartQty = async (itemId, quantity) => {
    try {
      const { data } = await api.put(`/cart/${itemId}`, { quantity });
      setCartItems(data.cart?.items || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update quantity', 'error');
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      const { data } = await api.delete(`/cart/${itemId}`);
      setCartItems(data.cart?.items || []);
      showToast('Removed from cart');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not remove item', 'error');
    }
  };

  const clearCart = async () => {
    try {
      await api.delete('/cart');
      setCartItems([]);
    } catch {
      // ignore
    }
  };

  const toggleWishlist = async (productId) => {
    if (!user) {
      showToast('Please log in to save items to your wishlist', 'error');
      return;
    }
    try {
      const { data } = await api.post('/wishlist/toggle', { productId });
      setWishlist(data.products || []);
      showToast(data.message);
    } catch (err) {
      showToast(err.response?.data?.message || 'Wishlist action failed', 'error');
    }
  };

  const isWishlisted = (productId) => wishlist.some((p) => p._id === productId);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + (item.productId?.price || 0) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        wishlist,
        cartCount,
        cartSubtotal,
        loadingCart,
        fetchCartAndWishlist,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
