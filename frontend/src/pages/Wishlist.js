import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import axios from 'axios';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Wishlist = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { wishlist, removeFromWishlist, loading } = useWishlist();
  const [products, setProducts] = useState({});
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    fetchProducts();
  }, [user, wishlist]);

  const fetchProducts = async () => {
    if (!wishlist.product_ids || wishlist.product_ids.length === 0) {
      setLoadingProducts(false);
      return;
    }

    try {
      const productPromises = wishlist.product_ids.map(id => axios.get(`${API}/products/${id}`));
      const responses = await Promise.all(productPromises);
      
      const productsMap = {};
      responses.forEach(response => {
        productsMap[response.data.id] = response.data;
      });
      setProducts(productsMap);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoadingProducts(false);
    }
  };

  const handleRemove = async (productId) => {
    try {
      await removeFromWishlist(productId);
      toast.success('Removed from wishlist');
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  if (loading || loadingProducts) {
    return (
      <div className="min-h-screen pt-32 pb-24 flex items-center justify-center" data-testid="loading-wishlist">
        <p className="text-[#666666]">Loading wishlist...</p>
      </div>
    );
  }

  if (!wishlist.product_ids || wishlist.product_ids.length === 0) {
    return (
      <div className="min-h-screen pt-32 pb-24" data-testid="empty-wishlist">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 lg:px-24 text-center">
          <Heart className="w-24 h-24 mx-auto text-[#666666] mb-8" strokeWidth={1} />
          <h1 className="text-4xl font-normal mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
            Your Wishlist is Empty
          </h1>
          <p className="text-[#666666] mb-8">Save your favorite items for later</p>
          <Link
            to="/shop"
            data-testid="browse-products-button"
            className="inline-block bg-[#064E3B] text-white px-8 py-4 uppercase tracking-widest text-xs hover:bg-[#053D2E] transition-all duration-300"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-24" data-testid="wishlist-page">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 lg:px-24">
        <h1 className="text-5xl font-medium tracking-tight mb-12" style={{ fontFamily: 'Playfair Display, serif' }} data-testid="wishlist-title">
          My Wishlist
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16" data-testid="wishlist-items">
          {wishlist.product_ids.map((productId) => {
            const product = products[productId];
            if (!product) return null;

            return (
              <div key={productId} className="group relative" data-testid={`wishlist-item-${productId}`}>
                <Link to={`/product/${product.id}`} className="block">
                  <div className="aspect-[3/4] w-full overflow-hidden bg-[#F2F2F0] mb-4">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-base font-light mb-1">{product.name}</h3>
                      <p className="text-xs text-[#666666] uppercase tracking-widest">
                        {product.category}
                      </p>
                    </div>
                    <p className="text-base font-normal">₹{product.price.toFixed(2)}</p>
                  </div>
                </Link>
                <button
                  onClick={() => handleRemove(productId)}
                  data-testid={`remove-wishlist-${productId}`}
                  className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-2 rounded-full hover:bg-red-50 transition-colors"
                >
                  <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/shop"
            data-testid="continue-shopping-wishlist"
            className="inline-block bg-transparent border border-[#1A1A1A] text-[#1A1A1A] px-8 py-4 uppercase tracking-widest text-xs hover:bg-[#1A1A1A] hover:text-white transition-all duration-300"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Wishlist;
