// src/components/ui/Toast.jsx
import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Info, XCircle, X } from 'lucide-react';

const typeConfig = {
  success: {
    bg: 'bg-green-600',
    icon: CheckCircle,
  },
  info: {
    bg: 'bg-leaf',
    icon: Info,
  },
  error: {
    bg: 'bg-red-600',
    icon: XCircle,
  },
};

export default function Toast({ isOpen, onClose, message, type = 'info', duration = 3000 }) {
  useEffect(() => {
    if (isOpen && duration) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [isOpen, duration, onClose]);

  const config = typeConfig[type] || typeConfig.info;
  const IconComponent = config.icon;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: 50, y: -20 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: 50, y: -20 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="fixed top-4 right-4 z-50 flex items-center gap-3 rounded-lg px-4 py-3 pr-8 text-white shadow-lg"
          style={{ background: config.bg }}
        >
          <IconComponent className="h-5 w-5 flex-shrink-0" />
          <p className="text-sm font-medium">{message}</p>
          <button
            onClick={onClose}
            className="absolute right-1 top-1/2 -translate-y-1/2 rounded-md p-1 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}