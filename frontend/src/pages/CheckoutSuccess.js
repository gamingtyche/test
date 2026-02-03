import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const CheckoutSuccess = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order_id');
  const { token } = useAuth();
  const { clearCart } = useCart();
  const [status, setStatus] = useState('checking');
  const [attempts, setAttempts] = useState(0);
  const maxAttempts = 10;

  useEffect(() => {
    if (orderId && token) {
      pollPaymentStatus();
    }
  }, [orderId, token]);

  const pollPaymentStatus = async () => {
    if (attempts >= maxAttempts) {
      setStatus('timeout');
      return;
    }

    try {
      const response = await axios.get(`${API}/checkout/status/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.payment_status === 'paid') {
        setStatus('success');
        await clearCart();
        return;
      } else if (response.data.payment_status === 'failed' || response.data.payment_status === 'cancelled') {
        setStatus('failed');
        return;
      }

      setAttempts(prev => prev + 1);
      setTimeout(pollPaymentStatus, 2000);
    } catch (error) {
      console.error('Error checking payment status:', error);
      setStatus('error');
    }
  };

  if (status === 'checking') {
    return (
      <div className="min-h-screen pt-32 pb-24 flex items-center justify-center" data-testid="checking-payment">
        <div className="text-center">
          <Loader2 className="w-16 h-16 animate-spin text-[#064E3B] mx-auto mb-4" />
          <p className="text-[#666666]">Verifying your payment...</p>
        </div>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="min-h-screen pt-32 pb-24" data-testid="payment-success">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <CheckCircle2 className="w-24 h-24 text-green-600 mx-auto mb-8" />
          <h1 className="text-5xl font-medium tracking-tight mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
            Order Confirmed!
          </h1>
          <p className="text-lg text-[#666666] mb-8">
            Thank you for your purchase. Your order has been successfully placed.
          </p>
          <div className="space-x-4">
            <Link
              to="/shop"
              data-testid="continue-shopping-success-button"
              className="inline-block bg-[#064E3B] text-white px-8 py-4 uppercase tracking-widest text-xs hover:bg-[#053D2E] transition-all duration-300"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-24" data-testid="payment-error">
      <div className="max-w-2xl mx-auto px-6 text-center">
        <h1 className="text-5xl font-medium tracking-tight mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
          Payment {status === 'timeout' ? 'Verification' : 'Failed'}
        </h1>
        <p className="text-lg text-[#666666] mb-8">
          {status === 'timeout'
            ? 'Payment verification is taking longer than expected. Please check your email for confirmation.'
            : 'There was an issue processing your payment. Please try again.'}
        </p>
        <Link
          to="/shop"
          className="inline-block bg-[#064E3B] text-white px-8 py-4 uppercase tracking-widest text-xs hover:bg-[#053D2E] transition-all duration-300"
        >
          Back to Shop
        </Link>
      </div>
    </div>
  );
};

export default CheckoutSuccess;
