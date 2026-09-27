// src/pages/About.jsx
import { motion } from 'framer-motion';
import { Leaf, Users, Truck, Sprout } from 'lucide-react';
import useCountUp from '../hooks/useCountUp';
import usePageTransition from '../hooks/usePageTransition';
import useReducedMotion from '../hooks/useReducedMotion';

const stats = [
  { icon: Sprout, value: 50000, suffix: '+', label: 'Seedlings Delivered' },
  { icon: Users, value: 1200, suffix: '+', label: 'Farmers Served' },
  { icon: Leaf, value: 50, suffix: '+', label: 'Varieties' },
  { icon: Truck, value: 47, suffix: '', label: 'Counties Reached' },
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
      <stat.icon className="h-8 w-8 text-gold" />
      <div className="font-mono text-3xl font-bold" ref={ref}>{count.toLocaleString()}{stat.suffix}</div>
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
          Rooted in Kenya,<br />Growing for the World
        </h1>
        <p className="text-lg text-soil max-w-2xl mx-auto">
          Mavuno Seedlings connects smallholder farmers and home gardeners with certified, 
          climate-matched fruit seedlings and the knowledge they need to succeed.
        </p>
      </section>
      <section className="bg-forest text-ivory py-16">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((stat, i) => <StatItem key={i} stat={stat} index={i} prefersReduced={prefersReduced} />)}
        </div>
      </section>
      <section className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="font-display text-3xl text-forest text-center mb-12">Our Team</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[1, 2, 3].map((n) => (
            <motion.div key={n} initial={prefersReduced ? false : { opacity: 0, y: 20 }} whileInView={prefersReduced ? {} : { opacity: 1, y: 0 }} viewport={{ once: true }} className="bg-white rounded-2xl p-6 shadow-sm text-center">
              <div className="w-24 h-24 bg-mist rounded-full mx-auto mb-4" />
              <h3 className="font-medium text-forest">Team Member {n}</h3>
              <p className="text-sm text-soil">Co-founder & Expert</p>
            </motion.div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}



/* 


 *  FOR COMPARISON PURPOSES
 * 
 * // src/pages/About.jsx
import { motion } from 'framer-motion';
import { Leaf, Users, Truck, Sprout } from 'lucide-react';
import useCountUp from '../hooks/useCountUp';
import useReducedMotion from '../hooks/useReducedMotion';

const stats = [
  { icon: Sprout, value: 50000, suffix: '+', label: 'Seedlings Delivered' },
  { icon: Users, value: 1200, suffix: '+', label: 'Farmers Served' },
  { icon: Leaf, value: 50, suffix: '+', label: 'Varieties' },
  { icon: Truck, value: 47, suffix: '', label: 'Counties Reached' },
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
      <stat.icon className="h-8 w-8 text-gold" />
      <div className="font-mono text-3xl font-bold" ref={ref}>
        {count.toLocaleString()}{stat.suffix}
      </div>
      <p className="text-ivory/70 text-sm">{stat.label}</p>
    </motion.div>
  );
}

export default function About() {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 20 }}
      animate={prefersReduced ? false : { opacity: 1, y: 0 }}
      exit={prefersReduced ? false : { opacity: 0, y: -20 }}
      className="pt-24 pb-16"
    >
      <section className="max-w-4xl mx-auto px-4 text-center mb-20">
        <h1 className="font-display text-5xl md:text-6xl text-forest font-bold leading-tight mb-6">
          Rooted in Kenya,<br />Growing for the World
        </h1>
        <p className="text-lg text-soil max-w-2xl mx-auto">
          Mavuno Seedlings connects smallholder farmers and home gardeners with certified, 
          climate-matched fruit seedlings and the knowledge they need to succeed.
        </p>
      </section>

      <section className="bg-forest text-ivory py-16">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((stat, i) => (
            <StatItem key={i} stat={stat} index={i} prefersReduced={prefersReduced} />
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="font-display text-3xl text-forest text-center mb-12">Our Team</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[1, 2, 3].map((n) => (
            <motion.div
              key={n}
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              whileInView={prefersReduced ? {} : { opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-2xl p-6 shadow-sm text-center"
            >
              <div className="w-24 h-24 bg-mist rounded-full mx-auto mb-4" />
              <h3 className="font-medium text-forest">Team Member {n}</h3>
              <p className="text-sm text-soil">Co-founder & Expert</p>
            </motion.div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}
 * 
 * 
 */