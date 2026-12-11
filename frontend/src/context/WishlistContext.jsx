// frontend/src/context/WishlistContext.jsx
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import wishlistService from '../services/wishlistService';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [ids, setIds] = useState([]);

  const reload = useCallback(async () => {
    try {
      const d = await wishlistService.list();
      setIds(d.data.products.map((p) => p._id));
    } catch (err) {
      /* not logged in or empty */
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) reload();
    else setIds([]);
  }, [isAuthenticated, reload]);

  const toggle = async (productId) => {
    const d = await wishlistService.toggle(productId);
    setIds((prev) => (d.data.added ? [...prev, productId] : prev.filter((i) => i !== productId)));
    return d.data.added;
  };

  const value = {
    ids,
    count: ids.length,
    toggle,
    has: (id) => ids.includes(id),
    reload,
  };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within WishlistProvider');
  return context;
};