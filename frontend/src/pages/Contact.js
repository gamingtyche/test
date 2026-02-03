import React, { useState } from 'react';
import { MapPin, Phone, Mail, Instagram, Facebook } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import axios from 'axios';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(`${API}/contact`, formData);
      toast.success('Message sent successfully!');
      setFormData({ name: '', email: '', message: '' });
    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-24" data-testid="contact-page">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 lg:px-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl md:text-6xl font-medium tracking-tight leading-tight mb-4" style={{ fontFamily: 'Playfair Display, serif' }} data-testid="contact-title">
            Get In Touch
          </h1>
          <p className="text-base font-light leading-relaxed text-[#666666]">
            We'd love to hear from you
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h2 className="text-3xl font-normal mb-8" style={{ fontFamily: 'Playfair Display, serif' }}>
              Contact Information
            </h2>

            <div className="space-y-8 mb-12">
              <div className="flex items-start space-x-4">
                <MapPin className="w-6 h-6 text-[#064E3B] mt-1" strokeWidth={1.5} />
                <div>
                  <h3 className="text-sm uppercase tracking-widest mb-2 font-medium">Location</h3>
                  <p className="text-base text-[#666666] font-light">
                    Mumbai, Maharashtra, India
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <Phone className="w-6 h-6 text-[#064E3B] mt-1" strokeWidth={1.5} />
                <div>
                  <h3 className="text-sm uppercase tracking-widest mb-2 font-medium">Phone</h3>
                  <p className="text-base text-[#666666] font-light">
                    +91 98765 43210
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <Mail className="w-6 h-6 text-[#064E3B] mt-1" strokeWidth={1.5} />
                <div>
                  <h3 className="text-sm uppercase tracking-widest mb-2 font-medium">Email</h3>
                  <p className="text-base text-[#666666] font-light">
                    info@odhaneeboutique.com
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm uppercase tracking-widest mb-4 font-medium">Follow Us</h3>
              <div className="flex space-x-4">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-12 h-12 border border-[#1A1A1A] flex items-center justify-center hover:bg-[#064E3B] hover:border-[#064E3B] hover:text-white transition-all"
                >
                  <Instagram className="w-5 h-5" />
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-12 h-12 border border-[#1A1A1A] flex items-center justify-center hover:bg-[#064E3B] hover:border-[#064E3B] hover:text-white transition-all"
                >
                  <Facebook className="w-5 h-5" />
                </a>
              </div>
            </div>

            <div className="mt-12">
              <h3 className="text-sm uppercase tracking-widest mb-4 font-medium">Visit Us</h3>
              <a
                href="https://maps.google.com/?q=Mumbai,Maharashtra,India"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="map-link"
                className="inline-block bg-transparent border border-[#1A1A1A] text-[#1A1A1A] px-6 py-3 uppercase tracking-widest text-xs hover:bg-[#1A1A1A] hover:text-white transition-all duration-300"
              >
                Open in Maps
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <form onSubmit={handleSubmit} className="space-y-6" data-testid="contact-form">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs uppercase tracking-widest">Name</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  data-testid="contact-name-input"
                  className="bg-transparent border-b border-[#1A1A1A]/20 px-0 py-3 focus:border-[#064E3B] focus:ring-0 rounded-none placeholder:text-[#1A1A1A]/40"
                  placeholder="Your name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs uppercase tracking-widest">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  data-testid="contact-email-input"
                  className="bg-transparent border-b border-[#1A1A1A]/20 px-0 py-3 focus:border-[#064E3B] focus:ring-0 rounded-none placeholder:text-[#1A1A1A]/40"
                  placeholder="Your email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message" className="text-xs uppercase tracking-widest">Message</Label>
                <Textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={6}
                  data-testid="contact-message-input"
                  className="bg-transparent border-b border-[#1A1A1A]/20 px-0 py-3 focus:border-[#064E3B] focus:ring-0 rounded-none placeholder:text-[#1A1A1A]/40 resize-none"
                  placeholder="Your message"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                data-testid="send-message-button"
                className="w-full bg-[#064E3B] text-white px-8 py-4 rounded-none uppercase tracking-widest text-xs hover:bg-[#053D2E] transition-all duration-300"
              >
                {loading ? 'Sending...' : 'Send Message'}
              </Button>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
