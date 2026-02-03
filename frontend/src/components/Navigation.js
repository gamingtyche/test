import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, User, Menu, X, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import AuthModal from './AuthModal';

const Navigation = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const { user, logout } = useAuth();
  const { getCartItemsCount } = useCart();
  const { wishlist } = useWishlist();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const cartCount = getCartItemsCount();
  const wishlistCount = wishlist.product_ids.length;

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: 'Blog', path: '/blog' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  if (user?.is_admin) {
    navLinks.push({ name: 'Admin', path: '/admin' });
  }

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#064E3B] shadow-md transition-all duration-300">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 lg:px-24">
          <div className="flex items-center justify-between h-20">
            <Link to="/" className="flex items-center" data-testid="logo-link">
              <img src="/odhanee-logo-white.png" alt="Odhanee Boutique - Stitch Perfect" className="h-16" />
            </Link>

            <div className="hidden md:flex items-center space-x-8">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  data-testid={`nav-${link.name.toLowerCase()}`}
                  className={`text-xs uppercase tracking-widest transition-colors duration-300 ${
                    location.pathname === link.path
                      ? 'text-[#D4AF37]'
                      : 'text-white hover:text-[#D4AF37]'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            <div className="flex items-center space-x-6">
              {user ? (
                <div className="hidden md:flex items-center space-x-4">
                  <span className="text-xs text-white/80">{user.name}</span>
                  <button
                    onClick={logout}
                    data-testid="logout-button"
                    className="text-xs uppercase tracking-widest text-white hover:text-[#D4AF37] transition-colors"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setAuthModalOpen(true)}
                  data-testid="login-button"
                  className="hidden md:flex items-center space-x-2 text-xs uppercase tracking-widest text-white hover:text-[#D4AF37] transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span>Login</span>
                </button>
              )}

              <Link to="/wishlist" className="relative" data-testid="wishlist-link">
                <Heart className="w-5 h-5 text-white" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[#D4AF37] text-[#1A1A1A] text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium" data-testid="wishlist-count">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <Link to="/cart" className="relative" data-testid="cart-link">
                <ShoppingCart className="w-5 h-5 text-white" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[#D4AF37] text-[#1A1A1A] text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium" data-testid="cart-count">
                    {cartCount}
                  </span>
                )}
              </Link>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden text-white"
                data-testid="mobile-menu-button"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-[#F9F9F7] border-t border-[#E5E5E5]" data-testid="mobile-menu">
            <div className="px-6 py-6 space-y-4">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-sm uppercase tracking-widest text-[#1A1A1A] hover:text-[#D4AF37] transition-colors"
                >
                  {link.name}
                </Link>
              ))}
              {user ? (
                <>
                  <div className="text-sm text-[#666666]">{user.name}</div>
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="block text-sm uppercase tracking-widest text-[#1A1A1A] hover:text-[#D4AF37] transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    setAuthModalOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  className="block text-sm uppercase tracking-widest text-[#1A1A1A] hover:text-[#D4AF37] transition-colors"
                >
                  Login
                </button>
              )}
            </div>
          </div>
        )}
      </nav>

      <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </>
  );
};

export default Navigation;
