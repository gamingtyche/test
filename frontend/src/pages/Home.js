import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Package, Shield, Truck } from 'lucide-react';
import axios from 'axios';
import { motion } from 'framer-motion';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, testimonialsRes] = await Promise.all([
          axios.get(`${API}/products`),
          axios.get(`${API}/testimonials`)
        ]);
        setFeaturedProducts(productsRes.data.slice(0, 3));
        setTestimonials(testimonialsRes.data);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden" data-testid="hero-section">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src="https://customer-assets.emergentagent.com/job_e62bdde7-0cff-43bc-a16c-9c819af81910/artifacts/y25gcotd_3%20tailor%20%281%29.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-black/40"></div>
        
        <div className="relative z-10 text-center text-white px-6">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="text-5xl md:text-7xl font-medium tracking-tight leading-tight mb-6"
            style={{ fontFamily: 'Playfair Display, serif' }}
            data-testid="hero-title"
          >
            Timeless Elegance,
            <br />
            Modern Grace
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="text-lg md:text-xl font-light leading-relaxed mb-8 max-w-2xl mx-auto"
          >
            Discover exquisite boutique fashion where traditional craftsmanship meets contemporary design
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <Link
              to="/shop"
              data-testid="shop-now-button"
              className="inline-flex items-center space-x-2 bg-white text-[#1A1A1A] px-8 py-4 uppercase tracking-widest text-xs hover:bg-[#D4AF37] hover:text-white transition-all duration-300"
            >
              <span>Shop Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 max-w-[1600px] mx-auto" data-testid="featured-products">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-normal tracking-tight mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
            Featured Collection
          </h2>
          <p className="text-base font-light leading-relaxed text-[#666666]">
            Handpicked pieces from our latest collection
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
          {featuredProducts.map((product) => (
            <Link
              key={product.id}
              to={`/product/${product.id}`}
              className="product-card group relative block"
              data-testid={`product-card-${product.id}`}
            >
              <div className="aspect-[3/4] w-full overflow-hidden bg-[#F2F2F0]">
                <img
                  src={product.image}
                  alt={product.name}
                  className="product-card-image w-full h-full object-cover"
                />
              </div>
              <div className="mt-4 flex justify-between items-start">
                <div>
                  <h3 className="text-base font-light">{product.name}</h3>
                  <p className="text-xs text-[#666666] uppercase tracking-widest mt-1">
                    {product.category}
                  </p>
                </div>
                <p className="text-base font-normal">₹{product.price.toFixed(2)}</p>
              </div>
            </Link>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link
            to="/shop"
            data-testid="view-all-button"
            className="inline-flex items-center space-x-2 bg-transparent border border-[#1A1A1A] text-[#1A1A1A] px-8 py-4 uppercase tracking-widest text-xs hover:bg-[#1A1A1A] hover:text-white transition-all duration-300"
          >
            <span>View All Products</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 md:py-32 bg-[#F2F2F0]" data-testid="testimonials-section">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 lg:px-24">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-normal tracking-tight mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
              What Our Customers Say
            </h2>
            <p className="text-base font-light leading-relaxed text-[#666666]">
              Trusted by fashion lovers across the country
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white p-8 shadow-sm"
                data-testid={`testimonial-${testimonial.id}`}
              >
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <svg key={i} className="w-5 h-5 text-[#D4AF37]" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-sm text-[#666666] font-light leading-relaxed mb-6">
                  "{testimonial.content}"
                </p>
                <div className="flex items-center">
                  <img src={testimonial.image} alt={testimonial.name} className="w-12 h-12 rounded-full mr-4" />
                  <p className="text-sm font-medium">{testimonial.name}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-[#F2F2F0]" data-testid="features-section">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 lg:px-24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <Package className="w-12 h-12 text-[#064E3B]" strokeWidth={1} />
              </div>
              <h3 className="text-lg font-normal mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
                Premium Quality
              </h3>
              <p className="text-sm text-[#666666] font-light">
                Handcrafted with the finest materials and attention to detail
              </p>
            </div>

            <div className="text-center">
              <div className="flex justify-center mb-4">
                <Truck className="w-12 h-12 text-[#064E3B]" strokeWidth={1} />
              </div>
              <h3 className="text-lg font-normal mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
                Free Shipping
              </h3>
              <p className="text-sm text-[#666666] font-light">
                Complimentary shipping on all orders across India
              </p>
            </div>

            <div className="text-center">
              <div className="flex justify-center mb-4">
                <Shield className="w-12 h-12 text-[#064E3B]" strokeWidth={1} />
              </div>
              <h3 className="text-lg font-normal mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
                Secure Payment
              </h3>
              <p className="text-sm text-[#666666] font-light">
                Safe and secure payment processing for your peace of mind
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-6 text-center" data-testid="cta-section">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-normal tracking-tight mb-6" style={{ fontFamily: 'Playfair Display, serif' }}>
            Discover Your Style
          </h2>
          <p className="text-lg md:text-xl font-light leading-relaxed text-[#666666] mb-8">
            Explore our latest collection and find the perfect piece that speaks to your unique sense of style
          </p>
          <Link
            to="/shop"
            data-testid="explore-collection-button"
            className="inline-block bg-[#064E3B] text-white px-8 py-4 uppercase tracking-widest text-xs hover:bg-[#053D2E] transition-all duration-300"
          >
            Explore Collection
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
