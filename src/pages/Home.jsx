// src/pages/Home.jsx
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, Truck, BookOpen, TreePine, ArrowRight } from 'lucide-react';
import Button from '../components/ui/Button';
import StarRating from '../components/ui/StarRating';
import ProductCard from '../components/product/ProductCard';
import usePageTransition from '../hooks/usePageTransition';
import useReducedMotion from '../hooks/useReducedMotion';
import { CATEGORIES, PRODUCTS } from '../data/products';

const featuredProducts = PRODUCTS.filter(p => p.tags.includes('bestseller')).slice(0, 6);
const testimonials = [
  { name: 'Grace W.', location: 'Kiambu', text: 'My Hass avocado seedlings are thriving. Mavuno made it so easy!', rating: 5 },
  { name: 'David M.', location: 'Meru', text: "Best quality mango grafts I've ever planted. Already fruiting in 2 years.", rating: 5 },
  { name: 'Achieng O.', location: 'Kisumu', text: "The growing guides are a lifesaver. I'm a first-time farmer and my pawpaws are healthy.", rating: 4 },
];

export default function Home() {
  const prefersReduced = useReducedMotion();
  const pageTransition = usePageTransition();
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const containerVariants = prefersReduced ? {} : {
    hidden: {},
    visible: { transition: { staggerChildren: 0.08 } },
  };
  const itemVariants = prefersReduced ? {} : {
    hidden: { y: 40, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 200, damping: 20 } },
  };

  return (
    <motion.div {...pageTransition} className="overflow-x-hidden">
      {/* Hero */}
      <section className="relative min-h-screen flex items-center bg-forest overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_30%_30%,_#4A7C59_0%,_transparent_50%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid lg:grid-cols-2 gap-10 items-center py-20">
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
            <motion.h1 variants={itemVariants} className="font-display text-5xl md:text-7xl text-ivory font-bold leading-tight">
              Your Orchard <br /><span className="text-gold">Starts Here.</span>
            </motion.h1>
            <motion.p variants={itemVariants} className="text-lg text-ivory/80 max-w-md">
              Premium grafted seedlings. Expert growing guides. Delivered across Kenya.
            </motion.p>
            <motion.div variants={itemVariants} className="flex flex-wrap gap-4">
              <Link to="/shop"><Button variant="primary" size="lg">Browse Seedlings <ArrowRight className="ml-2 h-5 w-5" /></Button></Link>
              <Link to="/about"><Button variant="ghost" size="lg" className="border border-ivory/20 text-ivory hover:bg-ivory/10">Our Story</Button></Link>
            </motion.div>
          </motion.div>
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-2 gap-4">
            {CATEGORIES.slice(0, 4).map((cat) => (
              <motion.div key={cat.id} variants={itemVariants} className="aspect-square rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10 flex flex-col items-center justify-center gap-2 text-center p-4">
                <span className="text-4xl">{cat.emoji}</span>
                <span className="text-ivory text-sm font-medium">{cat.label}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Trust Bar */}
      <section className="bg-ivory py-12">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[{ icon: ShieldCheck, label: 'Grafted & Healthy' },{ icon: Truck, label: 'Nationwide Delivery' },{ icon: BookOpen, label: 'Growing Guides Included' },{ icon: TreePine, label: 'Climate-Zone Matched' }].map((item, i) => (
            <motion.div key={i} initial={prefersReduced ? false : { opacity: 0, y: 10 }} whileInView={prefersReduced ? {} : { opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: prefersReduced ? 0 : i * 0.1 }} className="flex flex-col items-center gap-2 text-center">
              <div className="p-3 rounded-full bg-leaf/10"><item.icon className="h-6 w-6 text-leaf" /></div>
              <span className="text-sm font-medium text-forest">{item.label}</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Category Showcase */}
      <section className="py-20 bg-mist">
        <div className="max-w-7xl mx-auto px-4">
          <motion.h2 initial={prefersReduced ? false : { opacity: 0 }} whileInView={prefersReduced ? {} : { opacity: 1 }} viewport={{ once: true }} className="font-display text-4xl md:text-5xl text-forest text-center mb-12">
            What Will You Grow?
          </motion.h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {CATEGORIES.map((cat) => {
              const count = PRODUCTS.filter(p => p.category === cat.id).length;
              return (
                <motion.div key={cat.id} whileHover={prefersReduced ? {} : { y: -8, scale: 1.02 }} className="relative bg-white rounded-2xl p-6 shadow-sm cursor-pointer group overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-10 transition-opacity">
                    <span className="text-9xl transform scale-100 group-hover:scale-125 transition-transform duration-500">{cat.emoji}</span>
                  </div>
                  <div className="relative z-10 flex flex-col items-center gap-3">
                    <span className="text-5xl">{cat.emoji}</span>
                    <span className="font-medium text-forest text-center text-sm">{cat.label}</span>
                    <span className="text-xs text-soil/60">{count} varieties</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-ivory">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <motion.h2 initial={prefersReduced ? false : { opacity: 0 }} whileInView={prefersReduced ? {} : { opacity: 1 }} viewport={{ once: true }} className="font-display text-4xl text-forest">
              Best Sellers
            </motion.h2>
            <Link to="/shop" className="text-clay hover:underline font-medium text-sm">View all</Link>
          </div>
          <div className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide">
            {featuredProducts.map(product => (
              <div key={product.id} className="min-w-[300px] md:min-w-[340px] snap-start">
                <ProductCard product={product} variant="featured" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-forest text-ivory">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h2 className="font-display text-4xl mb-16">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {['Browse', 'Order', 'Deliver', 'Plant'].map((step, idx) => (
              <motion.div key={step} initial={prefersReduced ? false : { opacity: 0 }} whileInView={prefersReduced ? {} : { opacity: 1 }} viewport={{ once: true }} transition={{ delay: prefersReduced ? 0 : idx * 0.2 }} className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-full bg-leaf/30 flex items-center justify-center text-2xl font-bold text-gold">{idx + 1}</div>
                <span className="font-medium text-lg">{step}</span>
                <p className="text-ivory/60 text-sm">
                  {idx === 0 && 'Choose from 50+ varieties'}
                  {idx === 1 && 'Secure checkout'}
                  {idx === 2 && 'Nationwide delivery'}
                  {idx === 3 && 'Watch them grow'}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-mist">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="font-display text-4xl text-forest text-center mb-12">From Our Growers</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <motion.div key={i} initial={prefersReduced ? false : { opacity: 0, y: 20 }} whileInView={prefersReduced ? {} : { opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: prefersReduced ? 0 : i * 0.15 }} className="bg-white p-6 rounded-2xl shadow-sm">
                <StarRating rating={t.rating} className="mb-4" />
                <p className="text-forest italic mb-4">"{t.text}"</p>
                <p className="font-medium text-forest">{t.name}</p>
                <p className="text-sm text-soil">{t.location}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-20 bg-leaf/10 relative overflow-hidden">
        <div className="max-w-xl mx-auto px-4 text-center relative z-10">
          <h2 className="font-display text-3xl text-forest mb-4">Stay Rooted</h2>
          <p className="text-soil mb-6">Get planting tips and new arrivals to your inbox.</p>
          <form className="flex gap-3 max-w-md mx-auto">
            <input type="email" placeholder="your@email.com" className="flex-1 px-4 py-3 rounded-lg border border-soil/20 focus:outline-none focus:border-leaf" />
            <Button type="submit">Subscribe</Button>
          </form>
        </div>
        <span className="absolute top-0 right-0 text-[20rem] opacity-5 text-leaf select-none pointer-events-none">🌱</span>
      </section>
    </motion.div>
  );
}
// Local featured card variation (smaller)
function ProductCardFeatured({ product }) {
  // reuse similar card, but might be okay to import ProductCard with featured variant.
  // I'll just import ProductCard and use variant="featured" but for brevity I'll use the existing component.
  // We haven't imported ProductCard though. I'll import it.
  // But to avoid circular dependencies, it's fine. I'll import at top.
  // Actually I didn't import ProductCard in this file. I'll add it.
  // But I already have the main export. I'll just add import at top.
}