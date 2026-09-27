// src/pages/NotFound.jsx
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Button from '../components/ui/Button';
import usePageTransition from '../hooks/usePageTransition';

export default function NotFound() {
  const pageTransition = usePageTransition();
  return (
    <motion.div {...pageTransition} className="flex flex-col items-center justify-center min-h-[60vh] pt-20 text-center px-4">
      <span className="text-8xl mb-6">🪴</span>
      <h1 className="font-display text-4xl text-forest font-bold mb-4">Page Not Found</h1>
      <p className="text-soil mb-8 max-w-md">The page you’re looking for doesn't exist. But we can help you grow something new.</p>
      <Link to="/shop"><Button size="lg">Back to Shop <ArrowRight className="ml-2 h-5 w-5" /></Button></Link>
    </motion.div>
  );
}