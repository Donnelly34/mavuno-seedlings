// src/pages/NotFound.jsx
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

import ButtonLink from '../components/ui/ButtonLink';
import usePageTransition from '../hooks/usePageTransition';

export default function NotFound() {
  const pageTransition = usePageTransition();

  return (
    <motion.div
      {...pageTransition}
      className="flex min-h-[60vh] flex-col items-center justify-center px-4 pt-20 text-center"
    >
      <span className="mb-6 text-8xl" aria-hidden="true">🪴</span>
      <h1 className="mb-4 font-display text-4xl font-bold text-forest">
        Page Not Found
      </h1>
      <p className="mb-8 max-w-md text-soil">
        The page you are looking for does not exist. But we can help you grow
        something new.
      </p>
      <ButtonLink to="/shop" size="lg">
        Back to Shop <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
      </ButtonLink>
    </motion.div>
  );
}
