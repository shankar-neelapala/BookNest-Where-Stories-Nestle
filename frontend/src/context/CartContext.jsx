import { createContext, useContext, useState, useEffect } from 'react';
import API from '../utils/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user?.role === 'user') {
      fetchCart();
      fetchWishlist();
    } else {
      setCart([]);
      setWishlist([]);
    }
  }, [user]);

  const fetchCart = async () => {
    try {
      const res = await API.get('/cart');
      setCart(res.data);
    } catch (err) {}
  };

  const fetchWishlist = async () => {
    try {
      const res = await API.get('/wishlist');
      setWishlist(res.data);
    } catch (err) {}
  };

  const addToCart = async (bookId, quantity = 1) => {
    try {
      const res = await API.post('/cart/add', { bookId, quantity });
      setCart(res.data.cart);
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    }
  };

  const updateCart = async (bookId, quantity) => {
    try {
      const res = await API.put('/cart/update', { bookId, quantity });
      setCart(res.data.cart);
    } catch (err) {
      toast.error('Failed to update cart');
    }
  };

  const removeFromCart = async (bookId) => {
    try {
      await API.delete(`/cart/remove/${bookId}`);
      setCart(cart.filter(item => item.book._id !== bookId));
      toast.success('Removed from cart');
    } catch (err) {
      toast.error('Failed to remove item');
    }
  };

  const clearCart = async () => {
    try {
      await API.delete('/cart/clear');
      setCart([]);
    } catch (err) {}
  };

  const toggleWishlist = async (bookId) => {
    try {
      const res = await API.post(`/wishlist/toggle/${bookId}`);
      fetchWishlist();
      toast.success(res.data.message);
    } catch (err) {
      toast.error('Failed to update wishlist');
    }
  };

  const isInWishlist = (bookId) => wishlist.some(b => b._id === bookId);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + (item.book?.price || 0) * item.quantity, 0);

  return (
    <CartContext.Provider value={{
      cart, wishlist, cartCount, cartTotal,
      addToCart, updateCart, removeFromCart, clearCart,
      toggleWishlist, isInWishlist, fetchCart
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
