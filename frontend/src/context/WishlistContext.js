import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export const useWishlist = () => useContext(WishlistContext);

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const WishlistProvider = ({ children }) => {
  const { token, user } = useAuth();
  const [wishlist, setWishlist] = useState({ product_ids: [] });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token && user) {
      fetchWishlist();
    } else {
      setWishlist({ product_ids: [] });
    }
  }, [token, user]);

  const fetchWishlist = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API}/wishlist`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWishlist(response.data);
    } catch (error) {
      console.error('Failed to fetch wishlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToWishlist = async (productId) => {
    try {
      await axios.post(
        `${API}/wishlist/add`,
        { product_id: productId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchWishlist();
    } catch (error) {
      console.error('Failed to add to wishlist:', error);
      throw error;
    }
  };

  const removeFromWishlist = async (productId) => {
    try {
      await axios.delete(
        `${API}/wishlist/remove?product_id=${productId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchWishlist();
    } catch (error) {
      console.error('Failed to remove from wishlist:', error);
      throw error;
    }
  };

  const isInWishlist = (productId) => {
    return wishlist.product_ids.includes(productId);
  };

  return (
    <WishlistContext.Provider value={{ wishlist, loading, addToWishlist, removeFromWishlist, isInWishlist, fetchWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};
