import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import axios from 'axios';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Checkout = () => {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const { cart, clearCart } = useCart();
  const [products, setProducts] = useState({});
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  });

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    if (!cart.items || cart.items.length === 0) {
      navigate('/cart');
      return;
    }
    fetchProducts();
  }, [user, cart]);

  const fetchProducts = async () => {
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
    }
  };

  const calculateTotal = () => {
    return cart.items.reduce((total, item) => {
      const product = products[item.product_id];
      return total + (product ? product.price * item.quantity : 0);
    }, 0);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const orderItems = cart.items.map(item => ({
        product_id: item.product_id,
        product_name: products[item.product_id]?.name,
        quantity: item.quantity,
        price: products[item.product_id]?.price
      }));

      const orderResponse = await axios.post(
        `${API}/orders`,
        {
          items: orderItems,
          total: calculateTotal(),
          shipping_address: formData
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const checkoutResponse = await axios.post(
        `${API}/checkout/session`,
        {
          order_id: orderResponse.data.id,
          origin_url: window.location.origin
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Initialize Cashfree checkout
      const { load } = await import('@cashfreepayments/cashfree-js');
      const cashfree = await load({
        mode: 'production' // Use 'sandbox' for testing
      });

      const checkoutOptions = {
        paymentSessionId: checkoutResponse.data.payment_session_id,
        redirectTarget: '_self'
      };

      cashfree.checkout(checkoutOptions);
    } catch (error) {
      console.error('Checkout failed:', error);
      toast.error('Failed to process checkout');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-24" data-testid="checkout-page">
      <div className="max-w-[1200px] mx-auto px-6 md:px-12">
        <h1 className="text-5xl font-medium tracking-tight mb-12" style={{ fontFamily: 'Playfair Display, serif' }} data-testid="checkout-title">
          Checkout
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6" data-testid="checkout-form">
              <div className="space-y-4">
                <h2 className="text-2xl font-normal mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
                  Shipping Information
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                      data-testid="fullname-input"
                      className="bg-transparent border-b border-[#1A1A1A]/20 px-0 py-3 focus:border-[#064E3B] focus:ring-0 rounded-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      data-testid="email-input"
                      className="bg-transparent border-b border-[#1A1A1A]/20 px-0 py-3 focus:border-[#064E3B] focus:ring-0 rounded-none"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    data-testid="phone-input"
                    className="bg-transparent border-b border-[#1A1A1A]/20 px-0 py-3 focus:border-[#064E3B] focus:ring-0 rounded-none"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                    data-testid="address-input"
                    className="bg-transparent border-b border-[#1A1A1A]/20 px-0 py-3 focus:border-[#064E3B] focus:ring-0 rounded-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      required
                      data-testid="city-input"
                      className="bg-transparent border-b border-[#1A1A1A]/20 px-0 py-3 focus:border-[#064E3B] focus:ring-0 rounded-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      required
                      data-testid="state-input"
                      className="bg-transparent border-b border-[#1A1A1A]/20 px-0 py-3 focus:border-[#064E3B] focus:ring-0 rounded-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="pincode">Pincode</Label>
                    <Input
                      id="pincode"
                      name="pincode"
                      value={formData.pincode}
                      onChange={handleChange}
                      required
                      data-testid="pincode-input"
                      className="bg-transparent border-b border-[#1A1A1A]/20 px-0 py-3 focus:border-[#064E3B] focus:ring-0 rounded-none"
                    />
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                data-testid="pay-now-button"
                className="w-full bg-[#064E3B] text-white px-8 py-4 rounded-none uppercase tracking-widest text-xs hover:bg-[#053D2E] transition-all duration-300"
              >
                {loading ? 'Processing...' : 'Proceed to Payment'}
              </Button>
            </form>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-[#F2F2F0] p-8" data-testid="order-summary">
              <h2 className="text-2xl font-normal mb-6" style={{ fontFamily: 'Playfair Display, serif' }}>
                Order Summary
              </h2>

              <div className="space-y-4 mb-6">
                {cart.items.map((item) => {
                  const product = products[item.product_id];
                  if (!product) return null;

                  return (
                    <div key={item.product_id} className="flex justify-between text-sm">
                      <span className="text-[#666666]">
                        {product.name} x {item.quantity}
                      </span>
                      <span>₹{(product.price * item.quantity).toFixed(2)}</span>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-[#E5E5E5] pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-[#666666]">Subtotal</span>
                  <span data-testid="checkout-subtotal">₹{calculateTotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#666666]">Shipping</span>
                  <span className="text-[#064E3B]">Free</span>
                </div>
                <div className="flex justify-between text-lg font-normal pt-2">
                  <span>Total</span>
                  <span data-testid="checkout-total">₹{calculateTotal().toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
