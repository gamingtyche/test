import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const selectedCategory = searchParams.get('category') || 'All';

  const categories = ['All', 'Sarees', 'Lehengas', 'Suits', 'Bridal', 'Party Wear', 'Casual'];

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const url = selectedCategory && selectedCategory !== 'All'
        ? `${API}/products?category=${selectedCategory}`
        : `${API}/products`;
      const response = await axios.get(url);
      setProducts(response.data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (category) => {
    if (category === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category });
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-24" data-testid="shop-page">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 lg:px-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl md:text-6xl font-medium tracking-tight leading-tight mb-4" style={{ fontFamily: 'Playfair Display, serif' }} data-testid="shop-title">
            Our Collection
          </h1>
          <p className="text-base font-light leading-relaxed text-[#666666]">
            Discover timeless pieces crafted with elegance
          </p>
        </motion.div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-4 mb-16" data-testid="category-filter">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => handleCategoryChange(category)}
              data-testid={`category-${category.toLowerCase().replace(' ', '-')}`}
              className={`px-6 py-2 text-xs uppercase tracking-widest transition-all duration-300 ${
                selectedCategory === category || (category === 'All' && !selectedCategory)
                  ? 'bg-[#064E3B] text-white'
                  : 'bg-transparent border border-[#1A1A1A] text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="text-center py-20" data-testid="loading-indicator">
            <p className="text-[#666666]">Loading products...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20" data-testid="no-products">
            <p className="text-[#666666]">No products found in this category</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16" data-testid="products-grid">
            {products.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Link
                  to={`/product/${product.id}`}
                  className="product-card group relative block"
                  data-testid={`product-${product.id}`}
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
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Shop;
