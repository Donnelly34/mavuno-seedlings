// src/components/ui/Badge.jsx
import { CATEGORIES } from '../../data/products';

const getCategoryColor = (categoryId) => {
  const cat = CATEGORIES.find((c) => c.id === categoryId);
  return cat ? cat.color : '#4A7C59';
};

const variants = {
  category: (categoryId) => ({
    backgroundColor: `${getCategoryColor(categoryId)}20`,
    color: getCategoryColor(categoryId),
  }),
  tag: {
    backgroundColor: '#4A7C5920',
    color: '#4A7C59',
  },
  stock: (stock) => {
    if (stock > 10) return { backgroundColor: '#DCFCE7', color: '#166534' };
    if (stock > 0) return { backgroundColor: '#FEF9E7', color: '#B45309' };
    return { backgroundColor: '#FEE2E2', color: '#991B1B' };
  },
  rating: {
    backgroundColor: '#FEF3C7',
    color: '#92400E',
  },
};

export default function Badge({ children, variant = 'tag', value, className = '' }) {
  let style = {};
  
  if (variant === 'category' && value) {
    style = variants.category(value);
  } else if (variant === 'stock' && value !== undefined) {
    style = variants.stock(value);
  } else if (variant === 'rating') {
    style = variants.rating;
  } else if (variant === 'tag') {
    style = variants.tag;
  }
  
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}
      style={style}
    >
      {children}
    </span>
  );
}
