import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ShoppingCart, ArrowLeft, Heart, Star } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    fetchProduct();
    fetchReviews();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await axios.get(`${API}/products/${id}`);
      setProduct(response.data);
    } catch (error) {
      console.error('Failed to fetch product:', error);
      toast.error('Product not found');
      navigate('/shop');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`${API}/products/${id}/reviews`);
      setReviews(response.data);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Please login to add items to cart');
      return;
    }

    setAdding(true);
    try {
      await addToCart(product.id, 1);
      toast.success('Added to cart!');
    } catch (error) {
      toast.error('Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  const handleWishlistToggle = async () => {
    if (!user) {
      toast.error('Please login to add to wishlist');
      return;
    }

    try {
      if (isInWishlist(product.id)) {
        await removeFromWishlist(product.id);
        toast.success('Removed from wishlist');
      } else {
        await addToWishlist(product.id);
        toast.success('Added to wishlist');
      }
    } catch (error) {
      toast.error('Failed to update wishlist');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to submit a review');
      return;
    }

    setSubmittingReview(true);
    try {
      await axios.post(
        `${API}/products/${id}/reviews`,
        reviewForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Review submitted!');
      setReviewForm({ rating: 5, comment: '' });
      fetchReviews();
    } catch (error) {
      toast.error('Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen pt-32 pb-24 flex items-center justify-center" data-testid="loading-product">
        <p className="text-[#666666]">Loading product...</p>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="min-h-screen pt-32 pb-24" data-testid="product-detail-page">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 lg:px-24">
        <button
          onClick={() => navigate('/shop')}
          data-testid="back-button"
          className="flex items-center space-x-2 text-xs uppercase tracking-widest text-[#666666] hover:text-[#064E3B] transition-colors mb-12"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Shop</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-24">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="aspect-[3/4] w-full overflow-hidden bg-[#F2F2F0]"
          >
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
              data-testid="product-image"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col justify-center"
          >
            <p className="text-xs uppercase tracking-widest text-[#666666] mb-4" data-testid="product-category">
              {product.category}
            </p>
            <h1 className="text-4xl md:text-5xl font-normal tracking-tight mb-6" style={{ fontFamily: 'Playfair Display, serif' }} data-testid="product-name">
              {product.name}
            </h1>
            <p className="text-3xl font-normal mb-8" data-testid="product-price">
              ₹{product.price.toFixed(2)}
            </p>
            <p className="text-base font-light leading-relaxed text-[#666666] mb-8" data-testid="product-description">
              {product.description}
            </p>

            {product.in_stock ? (
              <div className="space-y-4">
                <Button
                  onClick={handleAddToCart}
                  disabled={adding || !user}
                  data-testid="add-to-cart-button"
                  className="w-full md:w-auto bg-[#064E3B] text-white px-8 py-4 rounded-none uppercase tracking-widest text-xs hover:bg-[#053D2E] transition-all duration-300 flex items-center justify-center space-x-2"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>{adding ? 'Adding...' : 'Add to Cart'}</span>
                </Button>
                
                <Button
                  onClick={handleWishlistToggle}
                  disabled={!user}
                  data-testid="wishlist-toggle-button"
                  className="w-full md:w-auto bg-transparent border border-[#1A1A1A] text-[#1A1A1A] px-8 py-4 rounded-none uppercase tracking-widest text-xs hover:bg-[#1A1A1A] hover:text-white transition-all duration-300 flex items-center justify-center space-x-2"
                >
                  <Heart className={`w-4 h-4 ${isInWishlist(product.id) ? 'fill-current' : ''}`} />
                  <span>{isInWishlist(product.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}</span>
                </Button>
              </div>
            ) : (
              <p className="text-red-600 text-sm" data-testid="out-of-stock">Out of Stock</p>
            )}

            {!user && (
              <p className="text-xs text-[#666666] mt-4">Please login to add items to cart or wishlist</p>
            )}
          </motion.div>
        </div>

        {/* Reviews Section */}
        <div className="mt-24" data-testid="reviews-section">
          <div className="mb-12">
            <h2 className="text-3xl font-normal mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
              Customer Reviews
            </h2>
            {reviews.length > 0 && (
              <div className="flex items-center space-x-4 mb-8">
                <div className="flex items-center">
                  <Star className="w-6 h-6 text-[#D4AF37] fill-[#D4AF37]" />
                  <span className="text-2xl font-normal ml-2">{averageRating}</span>
                </div>
                <span className="text-[#666666]">Based on {reviews.length} review{reviews.length !== 1 ? 's' : ''}</span>
              </div>
            )}
          </div>

          {/* Review Form */}
          {user && (
            <form onSubmit={handleSubmitReview} className="bg-[#F2F2F0] p-8 mb-12" data-testid="review-form">
              <h3 className="text-xl font-normal mb-6" style={{ fontFamily: 'Playfair Display, serif' }}>
                Write a Review
              </h3>
              
              <div className="mb-6">
                <label className="block text-sm mb-2">Rating</label>
                <div className="flex space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                      className="focus:outline-none"
                    >
                      <Star
                        className={`w-8 h-8 ${star <= reviewForm.rating ? 'text-[#D4AF37] fill-[#D4AF37]' : 'text-gray-300'}`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm mb-2">Your Review</label>
                <Textarea
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  required
                  rows={4}
                  data-testid="review-comment-input"
                  className="bg-white border border-[#E5E5E5] px-4 py-3 focus:border-[#064E3B] focus:ring-0 rounded-none"
                  placeholder="Share your experience with this product..."
                />
              </div>

              <Button
                type="submit"
                disabled={submittingReview}
                data-testid="submit-review-button"
                className="bg-[#064E3B] text-white px-8 py-3 rounded-none uppercase tracking-widest text-xs hover:bg-[#053D2E] transition-all duration-300"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </Button>
            </form>
          )}

          {/* Reviews List */}
          <div className="space-y-8" data-testid="reviews-list">
            {reviews.length === 0 ? (
              <p className="text-[#666666] text-center py-12">No reviews yet. Be the first to review!</p>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="border-b border-[#E5E5E5] pb-8" data-testid={`review-${review.id}`}>
                  <div className="flex items-center mb-3">
                    <div className="flex">
                      {[...Array(review.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 text-[#D4AF37] fill-[#D4AF37]" />
                      ))}
                    </div>
                    <span className="ml-4 text-sm font-medium">{review.user_name}</span>
                    <span className="ml-4 text-xs text-[#666666]">{new Date(review.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-base text-[#666666] font-light leading-relaxed">{review.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
