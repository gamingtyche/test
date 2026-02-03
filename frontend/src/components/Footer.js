import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Facebook, Mail, MapPin, Phone } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#1A1A1A] text-white py-24" data-testid="footer">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 lg:px-24">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div>
            <img src="/odhanee-logo-white.png" alt="Odhanee Boutique - Stitch Perfect" className="h-16 mb-6" />
            <p className="text-sm text-gray-400 font-light leading-relaxed">
              Exquisite boutique fashion with timeless elegance and traditional craftsmanship.
            </p>
          </div>

          <div>
            <h3 className="text-sm uppercase tracking-widest mb-6 font-medium">Quick Links</h3>
            <div className="space-y-3">
              <Link to="/shop" className="block text-sm text-gray-400 hover:text-[#D4AF37] transition-colors">
                Shop
              </Link>
              <Link to="/blog" className="block text-sm text-gray-400 hover:text-[#D4AF37] transition-colors">
                Blog
              </Link>
              <Link to="/about" className="block text-sm text-gray-400 hover:text-[#D4AF37] transition-colors">
                About Us
              </Link>
              <Link to="/contact" className="block text-sm text-gray-400 hover:text-[#D4AF37] transition-colors">
                Contact
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-sm uppercase tracking-widest mb-6 font-medium">Categories</h3>
            <div className="space-y-3">
              <Link to="/shop?category=Sarees" className="block text-sm text-gray-400 hover:text-[#D4AF37] transition-colors">
                Sarees
              </Link>
              <Link to="/shop?category=Lehengas" className="block text-sm text-gray-400 hover:text-[#D4AF37] transition-colors">
                Lehengas
              </Link>
              <Link to="/shop?category=Suits" className="block text-sm text-gray-400 hover:text-[#D4AF37] transition-colors">
                Suits
              </Link>
              <Link to="/shop?category=Bridal" className="block text-sm text-gray-400 hover:text-[#D4AF37] transition-colors">
                Bridal Collection
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-sm uppercase tracking-widest mb-6 font-medium">Contact</h3>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <MapPin className="w-4 h-4 text-[#D4AF37] mt-1" />
                <p className="text-sm text-gray-400">Mumbai, Maharashtra, India</p>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-[#D4AF37]" />
                <p className="text-sm text-gray-400">+91 98765 43210</p>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-[#D4AF37]" />
                <p className="text-sm text-gray-400">info@odhaneeboutique.com</p>
              </div>
            </div>
            <div className="flex space-x-4 mt-6">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-[#D4AF37] transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-[#D4AF37] transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-16 pt-8 text-center">
          <p className="text-xs text-gray-500">
            © 2025 Odhanee Boutique. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
