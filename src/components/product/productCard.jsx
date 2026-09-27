// src/components/product/ProductCard.jsx

// ProductCard.jsx — add these two imports near the top:
import { goldHairline } from '../../design/materials/borders';
import { lifted } from '../../design/materials/shadows';

import { useState } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { Heart, ShoppingCart, Check } from 'lucide-react';
import useCartStore from '../../store/useCartStore';
import useWishlistStore from '../../store/useWishlistStore';
import StarRating from '../ui/StarRating';
import Badge from '../ui/Badge';
import useReducedMotion from '../../hooks/useReducedMotion';
import { CATEGORIES } from '../../data/products';




export default function ProductCard({ product, variant = 'grid' }) {
  const addItem = useCartStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const isWishlisted = useWishlistStore((s) => s.isWishlisted(product.id));
  const [added, setAdded] = useState(false);
  const heartControls = useAnimation();
  const prefersReduced = useReducedMotion();

  const category = CATEGORIES.find((c) => c.id === product.category);

  const handleAddToCart = () => {
    addItem(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleHeartClick = async () => {
    toggleWishlist(product);
    if (!isWishlisted && !prefersReduced) {
      await heartControls.start({
        scale: [1, 1.4, 1],
        transition: { duration: 0.4 },
      });
    }
  };

  return (
    <motion.div
      layout={!prefersReduced}
      initial={prefersReduced ? false : { opacity: 0, scale: 0.95 }}
      animate={prefersReduced ? false : { opacity: 1, scale: 1 }}
      exit={prefersReduced ? false : { opacity: 0, scale: 0.95 }}
      whileHover={prefersReduced ? {} : {
        y: -8,
        transition: { type: 'spring', stiffness: 300, damping: 20 },
      }}
      className={`relative bg-white rounded-2xl shadow-md overflow-hidden group ${
        variant === 'featured' ? 'p-6' : 'p-4'
      } ${variant === 'featured' ? 'rotate-[-1.5deg] hover:rotate-0' : ''} transition-transform duration-300`}
    >
      {variant === 'featured' && (
        <div className="absolute bottom-0 left-0 right-0 h-8 overflow-hidden pointer-events-none z-10">
          <svg viewBox="0 0 400 20" preserveAspectRatio="none" className="absolute bottom-0 left-0 w-full h-full" fill="white">
            <path d="M0 0 C30 10, 70 10, 100 0 C130 -10, 170 10, 200 0 C230 -10, 270 10, 300 0 C330 -10, 370 10, 400 0 L400 20 L0 20 Z" />
          </svg>
        </div>
      )}
      <div className={`relative overflow-hidden rounded-xl ${variant === 'featured' ? 'mb-5' : 'mb-3'}`}>
        <motion.img
          src={product.image}
          alt={product.name}
          className="w-full aspect-square object-cover"
          whileHover={prefersReduced ? {} : { scale: 1.08 }}
          transition={{ duration: 0.3 }}
        />
        <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-white/90 backdrop-blur-sm rounded-full px-2.5 py-1 text-xs font-medium shadow-sm">
          <span>{category?.emoji}</span>
          <span className="text-forest text-[11px]">{category?.label}</span>
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <h3 className="font-body text-forest font-medium text-base leading-tight">{product.name}</h3>
        <p className="text-xs italic text-soil/70 font-mono">{product.botanicalName}</p>
        <p className="font-mono text-clay font-bold text-lg">KES {product.price.toLocaleString()}</p>
        <div className="flex items-center gap-1.5">
          <StarRating rating={product.rating} />
          <span className="text-xs text-soil/60">({product.reviewCount})</span>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-1">
          {product.tags.slice(0, 2).map((tag) => (
            <Badge key={tag} variant="tag">{tag}</Badge>
          ))}
        </div>
        <div className="flex items-center gap-2 mt-3">
          <motion.button
            onClick={handleAddToCart}
            whileTap={prefersReduced ? {} : { scale: 0.95 }}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-clay text-white text-sm font-medium hover:bg-clay/90 transition-colors"
          >
            {added ? (
              <><Check className="h-4 w-4" /> Added</>
            ) : (
              <><ShoppingCart className="h-4 w-4" /> Add to Cart</>
            )}
          </motion.button>
          <motion.button
            animate={heartControls}
            onClick={handleHeartClick}
            whileTap={prefersReduced ? {} : { scale: 0.9 }}
            className="p-2.5 rounded-lg border border-leaf/30 text-leaf hover:bg-leaf/10 transition-colors"
          >
            <Heart className="h-5 w-5" fill={isWishlisted ? '#4A7C59' : 'none'} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}