// src/pages/Wishlist.jsx
import { motion } from 'framer-motion';
import { Heart, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import ProductCard from '../components/product/ProductCard';
import useWishlistStore from '../store/useWishlistStore';
import usePageTransition from '../hooks/usePageTransition';

export default function Wishlist() {
  const items = useWishlistStore(s => s.items);
  const pageTransition = usePageTransition();

  return (
    <motion.div {...pageTransition} className="max-w-7xl mx-auto px-4 pt-24 pb-16">
      <h1 className="font-display text-4xl text-forest mb-8">Your Wishlist</h1>
      {items.length === 0 ? (
        <div className="text-center py-20">
          <Heart className="h-16 w-16 text-soil/30 mx-auto mb-4" />
          <p className="text-soil mb-6">Save the ones you love.</p>
          <Link to="/shop"><Button>Explore Seedlings <ArrowRight className="ml-2 h-4 w-4" /></Button></Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map(product => <ProductCard key={product.id} product={product} />)}
        </div>
      )}
    </motion.div>
  );
}