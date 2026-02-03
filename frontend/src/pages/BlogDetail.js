import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Calendar, User, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const BlogDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      const response = await axios.get(`${API}/blog/${id}`);
      setPost(response.data);
    } catch (error) {
      console.error('Failed to fetch blog post:', error);
      navigate('/blog');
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

  if (loading) {
    return (
      <div className="min-h-screen pt-32 pb-24 flex items-center justify-center" data-testid="loading-post">
        <p className="text-[#666666]">Loading post...</p>
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="min-h-screen pt-32 pb-24" data-testid="blog-detail-page">
      <div className="max-w-4xl mx-auto px-6 md:px-12">
        <Link
          to="/blog"
          data-testid="back-to-blog-button"
          className="flex items-center space-x-2 text-xs uppercase tracking-widest text-[#666666] hover:text-[#064E3B] transition-colors mb-12"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Blog</span>
        </Link>

        <motion.article
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center space-x-4 mb-6 text-xs text-[#666666] uppercase tracking-widest">
            <div className="flex items-center space-x-2">
              <Calendar className="w-3 h-3" />
              <span data-testid="post-date">{formatDate(post.published_at)}</span>
            </div>
            <div className="flex items-center space-x-2">
              <User className="w-3 h-3" />
              <span data-testid="post-author">{post.author}</span>
            </div>
          </div>

          <h1 className="text-5xl md:text-6xl font-medium tracking-tight leading-tight mb-8" style={{ fontFamily: 'Playfair Display, serif' }} data-testid="post-title">
            {post.title}
          </h1>

          <div className="aspect-[16/9] w-full overflow-hidden bg-[#F2F2F0] mb-12">
            <img
              src={post.image}
              alt={post.title}
              className="w-full h-full object-cover"
              data-testid="post-image"
            />
          </div>

          <div className="prose prose-lg max-w-none" data-testid="post-content">
            <p className="text-base font-light leading-relaxed text-[#1A1A1A] whitespace-pre-line">
              {post.content}
            </p>
          </div>
        </motion.article>
      </div>
    </div>
  );
};

export default BlogDetail;
