import React from 'react';
import { motion } from 'framer-motion';
import { Award, Heart, Users } from 'lucide-react';

const About = () => {
  return (
    <div className="min-h-screen pt-32 pb-24" data-testid="about-page">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 lg:px-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl md:text-6xl font-medium tracking-tight leading-tight mb-4" style={{ fontFamily: 'Playfair Display, serif' }} data-testid="about-title">
            Our Story
          </h1>
          <p className="text-base font-light leading-relaxed text-[#666666] max-w-3xl mx-auto">
            A journey of elegance, tradition, and timeless fashion
          </p>
        </motion.div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 mb-24">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="md:col-span-7 md:row-span-2 bg-[#F2F2F0] p-12 flex flex-col justify-center"
          >
            <h2 className="text-4xl font-normal mb-6" style={{ fontFamily: 'Playfair Display, serif' }}>
              Where Tradition Meets Elegance
            </h2>
            <p className="text-base font-light leading-relaxed text-[#666666] mb-6">
              Founded with a passion for preserving traditional Indian craftsmanship, Odhanee Boutique has been a beacon of elegance and quality for fashion enthusiasts. Our journey began with a simple vision: to bring exquisite, handcrafted pieces to those who appreciate the finer things in life.
            </p>
            <p className="text-base font-light leading-relaxed text-[#666666]">
              Every piece in our collection tells a story of skilled artisans, premium materials, and timeless design. We work closely with master craftspeople across India to ensure that each garment meets our exacting standards of quality and authenticity.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="md:col-span-5 aspect-[4/3] overflow-hidden"
          >
            <img
              src="https://images.unsplash.com/photo-1769107805465-bfd41863f1a0?q=80&w=1200&auto=format&fit=crop"
              alt="Boutique Interior"
              className="w-full h-full object-cover"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="md:col-span-5 aspect-[4/3] overflow-hidden"
          >
            <img
              src="https://images.unsplash.com/photo-1527167598984-8802d8028eea?q=80&w=1000&auto=format&fit=crop"
              alt="Silk Texture"
              className="w-full h-full object-cover"
            />
          </motion.div>
        </div>

        {/* Values Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-24" data-testid="values-section">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-center"
          >
            <div className="flex justify-center mb-6">
              <Award className="w-16 h-16 text-[#064E3B]" strokeWidth={1} />
            </div>
            <h3 className="text-2xl font-normal mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
              Quality Craftsmanship
            </h3>
            <p className="text-sm text-[#666666] font-light leading-relaxed">
              Each piece is meticulously handcrafted by skilled artisans using traditional techniques passed down through generations.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="text-center"
          >
            <div className="flex justify-center mb-6">
              <Heart className="w-16 h-16 text-[#064E3B]" strokeWidth={1} />
            </div>
            <h3 className="text-2xl font-normal mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
              Passion for Design
            </h3>
            <p className="text-sm text-[#666666] font-light leading-relaxed">
              We curate collections that blend timeless elegance with contemporary style, ensuring each piece is both beautiful and wearable.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="text-center"
          >
            <div className="flex justify-center mb-6">
              <Users className="w-16 h-16 text-[#064E3B]" strokeWidth={1} />
            </div>
            <h3 className="text-2xl font-normal mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
              Customer First
            </h3>
            <p className="text-sm text-[#666666] font-light leading-relaxed">
              Your satisfaction is our priority. We're committed to providing exceptional service and ensuring you find the perfect piece.
            </p>
          </motion.div>
        </div>

        {/* Mission Statement */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="bg-[#064E3B] text-white p-12 md:p-16 text-center"
          data-testid="mission-statement"
        >
          <h2 className="text-4xl md:text-5xl font-normal mb-6" style={{ fontFamily: 'Playfair Display, serif' }}>
            Our Mission
          </h2>
          <p className="text-lg md:text-xl font-light leading-relaxed max-w-4xl mx-auto">
            To celebrate and preserve traditional Indian craftsmanship while creating timeless fashion that empowers individuals to express their unique style with confidence and elegance.
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default About;
