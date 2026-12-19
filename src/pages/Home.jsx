// src/pages/Home.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, Truck, BookOpen, TreePine, ArrowRight } from 'lucide-react';
import Button from '../components/ui/Button';
import ButtonLink from '../components/ui/ButtonLink';
import FeaturedSeedlingsCarousel from '../components/home/FeaturedSeedlingsCarousel';
import usePageTransition from '../hooks/usePageTransition';
import useReducedMotion from '../hooks/useReducedMotion';
import { fadeUp, staggerContainer } from '../design/behavior/variants';
import { CATEGORIES, PRODUCTS } from '../data/products';

const featuredProducts = PRODUCTS.filter(p => p.tags.includes('bestseller')).slice(0, 6);

export default function Home() {
  const prefersReduced = useReducedMotion();
  const pageTransition = usePageTransition();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMessage, setNewsletterMessage] = useState('');

  const containerVariants = prefersReduced ? {} : staggerContainer;
  const itemVariants = prefersReduced ? {} : fadeUp;

  const howItWorksContainer = prefersReduced
    ? {}
    : {
        hidden: {},
        visible: { transition: { staggerChildren: 0.16, delayChildren: 0.1 } },
      };
  const howItWorksItem = prefersReduced
    ? {}
    : {
        hidden: { opacity: 0, y: 24, scale: 0.92 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { type: 'spring', stiffness: 180, damping: 22 },
        },
      };

  const handleNewsletter = (event) => {
    event.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterMessage(
      'Thank you. Newsletter delivery is not yet connected in this demonstration.'
    );
    setNewsletterEmail('');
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
              Premium grafted seedlings and expert growing guides for Kenyan growers.
            </motion.p>
            <motion.div variants={itemVariants} className="flex flex-wrap gap-4">
              <ButtonLink to="/shop" variant="primary" size="lg" premiumUnderline>
                Browse Seedlings <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink
                to="/about"
                variant="ghost"
                size="lg"
                premiumUnderline
                className="border border-surface/20 text-surface hover:bg-surface/10"
              >
                Our Story
              </ButtonLink>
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
          {[{ icon: ShieldCheck, label: 'Grafted Seedlings' },{ icon: Truck, label: 'Delivery Details Pending' },{ icon: BookOpen, label: 'Growing Guides Included' },{ icon: TreePine, label: 'Climate-Zone Matched' }].map((item, i) => (
            <motion.div key={i} initial={prefersReduced ? false : { opacity: 0, y: 10 }} whileInView={prefersReduced ? {} : { opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: prefersReduced ? 0 : i * 0.1 }} className="flex flex-col items-center gap-2 text-center">
              <div className="p-3 rounded-full bg-leaf/10"><item.icon className="h-6 w-6 text-forest" aria-hidden="true" /></div>
              <span className="text-sm font-medium text-forest">{item.label}</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Category Showcase */}
      <section className="category-canopy relative overflow-hidden py-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <span className="absolute -right-6 top-4 select-none font-display text-[14rem] leading-none text-forest opacity-[0.04]">✿</span>
        </div>
        <div className="relative max-w-7xl mx-auto px-4">
          <motion.h2 initial={prefersReduced ? false : { opacity: 0 }} whileInView={prefersReduced ? {} : { opacity: 1 }} viewport={{ once: true }} className="font-display text-4xl md:text-5xl text-forest text-center mb-12">
            What Will You Grow?
          </motion.h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {CATEGORIES.map((cat) => {
              const count = PRODUCTS.filter(p => p.category === cat.id).length;
              return (
                <Link
                  key={cat.id}
                  to={`/shop?category=${cat.id}`}
                  className="relative bg-white rounded-2xl p-6 shadow-sm group overflow-hidden transition-transform duration-300 hover:-translate-y-2 hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-forest/50"
                >
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-10 transition-opacity">
                    <span className="text-9xl transform scale-100 group-hover:scale-125 transition-transform duration-500">{cat.emoji}</span>
                  </div>
                  <div className="relative z-10 flex flex-col items-center gap-3">
                    <span className="text-5xl">{cat.emoji}</span>
                    <span className="font-medium text-forest text-center text-sm">{cat.label}</span>
                    <span className="text-xs text-soil/60">{count} varieties</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Seedlings */}
      <section
        id="featured-seedlings"
        tabIndex={-1}
        aria-labelledby="featured-seedlings-heading"
        className="scroll-mt-24 py-20 bg-surface"
      >
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <motion.h2
                id="featured-seedlings-heading"
                initial={prefersReduced ? false : { opacity: 0 }}
                whileInView={prefersReduced ? {} : { opacity: 1 }}
                viewport={{ once: true }}
                className="font-display text-4xl text-forest"
              >
                Featured Seedlings
              </motion.h2>
            </div>
            <Link
              to="/shop"
              className="text-forest font-medium text-sm"
            >
              View all
            </Link>
          </div>

          <FeaturedSeedlingsCarousel products={featuredProducts} />
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works-canopy relative overflow-hidden py-20 text-surface">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <span className="absolute -left-8 bottom-0 select-none font-display text-[16rem] leading-none text-surface opacity-[0.04]">✿</span>
        </div>
        <div className="relative max-w-5xl mx-auto px-4 text-center">
          <h2 className="font-display text-4xl mb-16">How It Works</h2>
          <motion.div
            initial={prefersReduced ? false : 'hidden'}
            animate={prefersReduced ? undefined : 'visible'}
            variants={howItWorksContainer}
            className="grid grid-cols-1 md:grid-cols-4 gap-8"
          >
            {['Browse', 'Order', 'Deliver', 'Plant'].map((step, idx) => (
              <motion.div key={step} variants={howItWorksItem} className="flex flex-col items-center gap-3">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-surface/15 bg-surface/10 text-2xl font-bold text-surface">{idx + 1}</div>
                <span className="font-medium text-lg">{step}</span>
                <p className="text-surface/70 text-sm">
                  {idx === 0 && `Choose from ${PRODUCTS.length} varieties`}
                  {idx === 1 && 'Guided demonstration checkout'}
                  {idx === 2 && 'Delivery arranged once confirmed'}
                  {idx === 3 && 'Watch them grow'}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="stay-rooted-texture relative overflow-hidden py-20">
        <span aria-hidden="true" className="absolute -left-16 bottom-0 h-56 w-56 rounded-full border border-forest/10" />
        <div className="max-w-xl mx-auto px-4 text-center relative z-10">
          <h2 className="font-display text-3xl text-forest mb-4">Stay Rooted</h2>
          <p className="text-soil mb-6">Get planting tips and new arrivals to your inbox.</p>
          <form onSubmit={handleNewsletter} className="flex gap-3 max-w-md mx-auto">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              value={newsletterEmail}
              onChange={(event) => setNewsletterEmail(event.target.value)}
              placeholder="your@email.com"
              className="flex-1 px-4 py-3 rounded-lg border border-soil/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/50"
            />
            <Button type="submit">Subscribe</Button>
          </form>
          {newsletterMessage && (
            <p role="status" className="mt-3 text-sm text-soil">
              {newsletterMessage}
            </p>
          )}
        </div>
        <span className="absolute top-0 right-0 text-[20rem] opacity-5 text-leaf select-none pointer-events-none">🌱</span>
      </section>
    </motion.div>
  );
}
