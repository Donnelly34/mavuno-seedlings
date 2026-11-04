// src/components/ui/Button.jsx

import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import useReducedMotion from '../../hooks/useReducedMotion';

const variantClasses = {
primary:
'bg-clay text-white hover:bg-clay/90 focus-visible:ring-clay/50',

secondary:
'border-2 border-leaf text-leaf hover:bg-leaf hover:text-white focus-visible:ring-leaf/50',

ghost:
'text-forest hover:bg-mist focus-visible:ring-forest/50',
};

const sizeClasses = {
sm: 'px-3 py-1.5 text-sm gap-1.5',
md: 'px-5 py-2.5 text-base gap-2',
lg: 'px-7 py-3.5 text-lg gap-2.5',
};

const glowClasses = {
none: '',

clay:
'hover:shadow-[0_0_24px_color-mix(in_srgb,var(--color-accent-muted)_40%,transparent)] focus-visible:shadow-[0_0_24px_color-mix(in_srgb,var(--color-accent-muted)_40%,transparent)]',

gold:
'hover:shadow-[0_0_18px_color-mix(in_srgb,var(--color-accent)_35%,transparent)] focus-visible:shadow-[0_0_18px_color-mix(in_srgb,var(--color-accent)_35%,transparent)]',

leaf:
'hover:shadow-[0_0_16px_color-mix(in_srgb,var(--color-leaf)_30%,transparent)] focus-visible:shadow-[0_0_16px_color-mix(in_srgb,var(--color-leaf)_30%,transparent)]',
};

export default function Button({
children,
variant = 'primary',
size = 'md',
glow = 'none',
loading = false,
disabled = false,
className = '',
type = 'button',
...props
}) {
const prefersReduced = useReducedMotion();

const selectedGlow = glowClasses[glow] ?? '';

return (
<motion.button
type={type}
whileTap={prefersReduced ? undefined : { scale: 0.98 }}
disabled={disabled || loading}
className={`         inline-flex items-center justify-center gap-2
        rounded-lg font-medium
        transition-all duration-300
        focus:outline-none focus-visible:ring-2
        focus-visible:ring-offset-2
        disabled:pointer-events-none disabled:opacity-50
        ${variantClasses[variant] ?? variantClasses.primary}
        ${sizeClasses[size] ?? sizeClasses.md}
        ${selectedGlow}
        ${className}
      `}
{...props}
>
{loading && ( <Loader2
       className="h-4 w-4 animate-spin"
       aria-hidden="true"
     />
)}


  {children}
</motion.button>


);
}



