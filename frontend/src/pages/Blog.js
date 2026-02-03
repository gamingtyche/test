import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Calendar, User, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Blog = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await axios.get(`${API}/blog`);
      setPosts(response.data);
    } catch (error) {
      console.error('Failed to fetch blog posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen pt-32 pb-24" data-testid="blog-page">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 lg:px-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl md:text-6xl font-medium tracking-tight leading-tight mb-4" style={{ fontFamily: 'Playfair Display, serif' }} data-testid="blog-title">
            Our Stories
          </h1>
          <p className="text-base font-light leading-relaxed text-[#666666]">
            Discover the latest trends, designs, and insights from the world of fashion
          </p>
        </motion.div>

        {loading ? (
          <div className="text-center py-20" data-testid="loading-posts">
            <p className="text-[#666666]">Loading posts...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20" data-testid="no-posts">
            <p className="text-[#666666]">No blog posts yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16" data-testid="blog-grid">
            {posts.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Link to={`/blog/${post.id}`} className="group block" data-testid={`blog-post-${post.id}`}>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#F2F2F0] mb-4">
                    <img
                      src={post.image}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex items-center space-x-4 mb-3 text-xs text-[#666666] uppercase tracking-widest">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-3 h-3" />
                      <span>{formatDate(post.published_at)}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <User className="w-3 h-3" />
                      <span>{post.author}</span>
                    </div>
                  </div>
                  <h2 className="text-2xl font-normal mb-3 group-hover:text-[#064E3B] transition-colors" style={{ fontFamily: 'Playfair Display, serif' }}>
                    {post.title}
                  </h2>
                  <p className="text-sm text-[#666666] font-light leading-relaxed mb-4">
                    {post.excerpt}
                  </p>
                  <div className="flex items-center space-x-2 text-xs uppercase tracking-widest text-[#064E3B]">
                    <span>Read More</span>
                    <ArrowRight className="w-3 h-3" />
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

export default Blog;
