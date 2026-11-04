// src/components/product/ProductCard.jsx

// ProductCard.jsx — add these two imports near the top:
import { goldHairline } from '../../design/materials/borders';
import { resting, lifted } from '../../design/materials/shadows';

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
      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
      animate={prefersReduced ? false : { opacity: 1, y: 0 }}
      exit={prefersReduced ? false : { opacity: 0, y: 8 }}
      whileHover={prefersReduced ? {} : {
        y: -4,
        transition: { type: 'spring', stiffness: 300, damping: 20 },
      }}

      className={`
        group relative overflow-hidden rounded-2xl bg-white
        shadow-[var(--shadow-soft)]
        transition-shadow duration-300
        hover:shadow-[0_20px_45px_color-mix(in_srgb,var(--color-text)_18%,transparent)]
        ${variant === 'featured' ? 'p-6' : 'p-4'}
        ${variant === 'featured' ? 'rotate-[-1.5deg] hover:rotate-0' : ''}
      `}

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
          <span className="text-ink text-[11px]">{category?.label}</span>
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <h3 className="font-body text-ink font-medium text-base leading-tight">{product.name}</h3>
        <p className="text-xs italic text-muted/70 font-mono">{product.botanicalName}</p>
        <p className="font-mono text-accent-muted font-bold text-lg">KES {product.price.toLocaleString()}</p>
        <div className="flex items-center gap-1.5">
          <StarRating rating={product.rating} />
          <span className="text-xs text-muted/60">({product.reviewCount})</span>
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
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-accent-muted text-inverse text-sm font-medium hover:bg-accent-muted/90 transition-colors"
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
            className="p-2.5 rounded-lg border border-accent-secondary/30 text-accent-secondary hover:bg-accent-secondary/10 transition-colors"
          >
            <Heart className="h-5 w-5" fill={isWishlisted ? 'var (--color-accent-secondary)' : 'none'} z={-40} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}