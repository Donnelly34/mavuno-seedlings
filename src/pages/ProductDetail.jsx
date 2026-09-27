// src/pages/ProductDetail.jsx
import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ShoppingCart, Minus, Plus, MapPin, Truck } from 'lucide-react';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import StarRating from '../components/ui/StarRating';
import useCartStore from '../store/useCartStore';
import useWishlistStore from '../store/useWishlistStore';
import usePageTransition from '../hooks/usePageTransition';
import useReducedMotion from '../hooks/useReducedMotion';
import { PRODUCTS, CATEGORIES } from '../data/products';

export default function ProductDetail() {
  const { id } = useParams();
  const product = PRODUCTS.find(p => p.id === id);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [qtyAnim, setQtyAnim] = useState(false);
  const addItem = useCartStore(s => s.addItem);
  const toggleWishlist = useWishlistStore(s => s.toggle);
  const isWishlisted = useWishlistStore(s => s.isWishlisted(id || ''));
  const prefersReduced = useReducedMotion();
  const pageTransition = usePageTransition();

  if (!product) return <div className="pt-24 text-center">Product not found.</div>;

  const category = CATEGORIES.find(c => c.id === product.category);
  const related = PRODUCTS.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);

  const handleQtyChange = (delta) => {
    setQty(prev => Math.max(1, prev + delta));
    setQtyAnim(true);
    setTimeout(() => setQtyAnim(false), 300);
  };

  return (
    <motion.div {...pageTransition} className="max-w-7xl mx-auto px-4 pt-24 pb-16">
      <div className="grid lg:grid-cols-2 gap-10">
        <div className="space-y-4">
          <motion.div className="aspect-square rounded-2xl overflow-hidden bg-white shadow-md">
            <AnimatePresence mode="wait">
              <motion.img key={product.image} src={product.image} alt={product.name} className="w-full h-full object-cover" initial={prefersReduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={prefersReduced ? false : { opacity: 0 }} />
            </AnimatePresence>
          </motion.div>
          <div className="flex gap-3">
            {[product.image, product.image, product.image, product.image].map((src, i) => (
              <div key={i} className="w-20 h-20 rounded-lg overflow-hidden border-2 border-mist cursor-pointer"><img src={src} alt="" className="w-full h-full object-cover" /></div>
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <div>
            <Badge variant="category" value={product.category}>{category?.emoji} {category?.label}</Badge>
            <h1 className="font-display text-3xl md:text-4xl text-forest mt-3">{product.name}</h1>
            <p className="font-mono text-soil italic">{product.botanicalName}</p>
          </div>
          <div className="flex items-center gap-2">
            <StarRating rating={product.rating} />
            <span className="text-sm text-soil">({product.reviewCount} reviews)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-forest">Stock:</span>
            <Badge variant="stock" value={product.stock}>{product.stock > 10 ? 'In Stock' : product.stock > 0 ? 'Low Stock' : 'Out of Stock'}</Badge>
          </div>
          <div className="font-mono text-3xl font-bold text-clay">KES {product.price.toLocaleString()}</div>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-forest">Qty:</span>
            <div className="flex items-center border border-soil/20 rounded-lg">
              <button onClick={() => handleQtyChange(-1)} className="p-2.5 hover:bg-mist"><Minus className="h-4 w-4" /></button>
              <motion.span key={qty} initial={qtyAnim && !prefersReduced ? { y: 20, opacity: 0 } : false} animate={qtyAnim && !prefersReduced ? { y: 0, opacity: 1 } : {}} className="w-12 text-center font-medium">{qty}</motion.span>
              <button onClick={() => handleQtyChange(1)} className="p-2.5 hover:bg-mist"><Plus className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="flex flex-wrap gap-4">
            <Button onClick={() => addItem(product, qty)} className="flex-1 sm:flex-none"><ShoppingCart className="h-5 w-5 mr-2" /> Add to Cart</Button>
            <Button variant="secondary" onClick={() => toggleWishlist(product)}>
              <Heart className={`h-5 w-5 mr-2 ${isWishlisted ? 'fill-leaf' : ''}`} /> {isWishlisted ? 'Wishlisted' : 'Wishlist'}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {product.climateZones.map(zone => <span key={zone} className="px-3 py-1 bg-leaf/10 text-leaf rounded-full text-xs font-medium flex items-center gap-1"><MapPin className="h-3 w-3" /> {zone}</span>)}
          </div>
        </div>
      </div>
      <div className="mt-16">
        <div className="flex border-b border-mist gap-6">
          {['description', 'growingGuide', 'delivery', 'reviews'].filter(tab => {
            if (tab === 'growingGuide') return product.growingGuide;
            if (tab === 'reviews') return product.reviewCount > 0;
            return true;
          }).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`pb-3 text-sm font-medium transition-colors ${activeTab === tab ? 'text-leaf border-b-2 border-leaf' : 'text-soil'}`}>
              {tab.charAt(0).toUpperCase() + tab.slice(1).replace('growingGuide', 'Growing Guide')}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={prefersReduced ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={prefersReduced ? false : { opacity: 0, y: -10 }} className="py-6 text-soil leading-relaxed">
            {activeTab === 'description' && <p>{product.description}</p>}
            {activeTab === 'growingGuide' && product.growingGuide && <p>{product.growingGuide}</p>}
            {activeTab === 'delivery' && (
              <div className="flex gap-6 flex-wrap">
                <div className="flex items-center gap-2"><Truck className="h-5 w-5 text-leaf" /><span>Nationwide delivery within 3-5 days</span></div>
                <p>Height at delivery: {product.heightAtDelivery}</p>
              </div>
            )}
            {activeTab === 'reviews' && <p>Loading reviews...</p>}
          </motion.div>
        </AnimatePresence>
      </div>
      {related.length > 0 && (
        <div className="mt-20">
          <h2 className="font-display text-2xl text-forest mb-6">You Might Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {related.map(p => (
              <Link key={p.id} to={`/shop/${p.id}`} className="group">
                <div className="bg-white rounded-xl shadow-sm p-3 hover:shadow-md transition">
                  <img src={p.image} className="w-full aspect-square object-cover rounded-lg mb-2" />
                  <p className="text-sm font-medium text-forest">{p.name}</p>
                  <p className="font-mono text-clay font-bold">KES {p.price}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}