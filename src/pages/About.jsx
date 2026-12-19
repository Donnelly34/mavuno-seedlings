// src/pages/About.jsx
import { motion } from 'framer-motion';
import { Leaf, Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';

import useCountUp from '../hooks/useCountUp';
import usePageTransition from '../hooks/usePageTransition';
import useReducedMotion from '../hooks/useReducedMotion';
import { CATEGORIES, PRODUCTS } from '../data/products';

// Only facts the repository can prove are shown. Trading history, customers
// served, counties reached, team members and contact channels require owner
// input; the Project Status page records them as outstanding rather than
// filling this page with invented values.
const stats = [
  {
    icon: Sprout,
    value: PRODUCTS.length,
    suffix: '',
    label: 'Seedlings in the catalogue',
  },
  {
    icon: Leaf,
    value: CATEGORIES.length,
    suffix: '',
    label: 'Plant categories',
  },
];

function StatItem({ stat, index, prefersReduced }) {
  const { count, ref } = useCountUp(stat.value, 2);
  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 20 }}
      whileInView={prefersReduced ? {} : { opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: prefersReduced ? 0 : index * 0.1 }}
      className="flex flex-col items-center gap-2"
    >
      <stat.icon className="h-8 w-8 text-gold" aria-hidden="true" />
      <div className="font-mono text-3xl font-bold" ref={ref}>
        {count.toLocaleString()}
        {stat.suffix}
      </div>
      <p className="text-ivory/70 text-sm">{stat.label}</p>
    </motion.div>
  );
}

export default function About() {
  const prefersReduced = useReducedMotion();
  const pageTransition = usePageTransition();

  return (
    <motion.div {...pageTransition} className="pt-24 pb-16">
      <section className="max-w-4xl mx-auto px-4 text-center mb-20">
        <h1 className="font-display text-5xl md:text-6xl text-forest font-bold leading-tight mb-6">
          Rooted in Kenya,
          <br />
          Growing for the World
        </h1>
        <p className="text-lg text-soil max-w-2xl mx-auto">
          Mavuno Seedlings is a Kenyan nursery offering fruit-tree and
          horticultural seedlings to farmers, landscapers and home gardeners.
          The catalogue presents each variety with growing guidance so buyers
          can choose plants suited to their climate.
        </p>
      </section>

      <section className="bg-forest text-ivory py-16">
        <div className="max-w-3xl mx-auto px-4 grid grid-cols-1 gap-8 text-center sm:grid-cols-2">
          {stats.map((stat, i) => (
            <StatItem
              key={stat.label}
              stat={stat}
              index={i}
              prefersReduced={prefersReduced}
            />
          ))}
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 py-20">
        <div className="rounded-2xl border border-hairline bg-surface p-6 text-center sm:p-8">
          <h2 className="font-display text-2xl text-forest">
            Business details
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Team information, trading history, delivery areas and official
            contact channels are published only once Mavuno has confirmed
            them. Nothing on this page should be read as a confirmed business
            claim.
          </p>
          <Link
            to="/project-status"
            className="mt-5 inline-block text-sm font-medium text-forest underline decoration-hairline underline-offset-4 transition-colors hover:text-leaf"
          >
            See the full Project Status &amp; Next Steps
          </Link>
        </div>
      </section>
    </motion.div>
  );
}
