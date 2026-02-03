import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Trash2, ShoppingBag } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import axios from 'axios';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Cart = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, removeFromCart, loading } = useCart();
  const [products, setProducts] = useState({});
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    fetchProducts();
  }, [user, cart]);

  const fetchProducts = async () => {
    if (!cart.items || cart.items.length === 0) {
      setLoadingProducts(false);
      return;
    }

    try {
      const productIds = cart.items.map(item => item.product_id);
      const productPromises = productIds.map(id => axios.get(`${API}/products/${id}`));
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
      await removeFromCart(productId);
      toast.success('Item removed from cart');
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  const calculateTotal = () => {
    return cart.items.reduce((total, item) => {
      const product = products[item.product_id];
      return total + (product ? product.price * item.quantity : 0);
    }, 0);
  };

  if (loading || loadingProducts) {
    return (
      <div className="min-h-screen pt-32 pb-24 flex items-center justify-center" data-testid="loading-cart">
        <p className="text-[#666666]">Loading cart...</p>
      </div>
    );
  }

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="min-h-screen pt-32 pb-24" data-testid="empty-cart">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 lg:px-24 text-center">
          <ShoppingBag className="w-24 h-24 mx-auto text-[#666666] mb-8" strokeWidth={1} />
          <h1 className="text-4xl font-normal mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
            Your Cart is Empty
          </h1>
          <p className="text-[#666666] mb-8">Start shopping and add items to your cart</p>
          <Link
            to="/shop"
            data-testid="continue-shopping-button"
            className="inline-block bg-[#064E3B] text-white px-8 py-4 uppercase tracking-widest text-xs hover:bg-[#053D2E] transition-all duration-300"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-24" data-testid="cart-page">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 lg:px-24">
        <h1 className="text-5xl font-medium tracking-tight mb-12" style={{ fontFamily: 'Playfair Display, serif' }} data-testid="cart-title">
          Shopping Cart
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-6" data-testid="cart-items">
            {cart.items.map((item) => {
              const product = products[item.product_id];
              if (!product) return null;

              return (
                <div
                  key={item.product_id}
                  className="flex gap-6 pb-6 border-b border-[#E5E5E5]"
                  data-testid={`cart-item-${item.product_id}`}
                >
                  <Link to={`/product/${product.id}`} className="flex-shrink-0">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-24 h-32 object-cover bg-[#F2F2F0]"
                    />
                  </Link>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <Link to={`/product/${product.id}`}>
                        <h3 className="text-lg font-light mb-1 hover:text-[#064E3B] transition-colors">
                          {product.name}
                        </h3>
                      </Link>
                      <p className="text-xs text-[#666666] uppercase tracking-widest">
                        {product.category}
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-base font-normal">₹{product.price.toFixed(2)}</p>
                      <p className="text-sm text-[#666666]">Qty: {item.quantity}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRemove(item.product_id)}
                    data-testid={`remove-item-${item.product_id}`}
                    className="text-[#666666] hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-[#F2F2F0] p-8" data-testid="cart-summary">
              <h2 className="text-2xl font-normal mb-6" style={{ fontFamily: 'Playfair Display, serif' }}>
                Order Summary
              </h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-[#666666]">Subtotal</span>
                  <span data-testid="subtotal">₹{calculateTotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#666666]">Shipping</span>
                  <span className="text-[#064E3B]">Free</span>
                </div>
                <div className="border-t border-[#E5E5E5] pt-4 flex justify-between text-lg font-normal">
                  <span>Total</span>
                  <span data-testid="total">₹{calculateTotal().toFixed(2)}</span>
                </div>
              </div>

              <Button
                onClick={() => navigate('/checkout')}
                data-testid="proceed-checkout-button"
                className="w-full bg-[#064E3B] text-white px-8 py-4 rounded-none uppercase tracking-widest text-xs hover:bg-[#053D2E] transition-all duration-300"
              >
                Proceed to Checkout
              </Button>

              <Link
                to="/shop"
                data-testid="continue-shopping-link"
                className="block text-center text-xs uppercase tracking-widest text-[#666666] hover:text-[#064E3B] transition-colors mt-4"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
