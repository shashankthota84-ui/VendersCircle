// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-forest hover:bg-forest-dark text-white shadow-soft hover:shadow-card active:scale-[0.99]',
  secondary:
    'bg-mint hover:bg-[#d5ecd7] text-forest-dark border border-leaf/20',
  outline:
    'bg-white hover:bg-mint/40 text-forest-dark border border-forest/20',
  ghost:
    'bg-transparent hover:bg-mint/60 text-forest-dark',
  danger:
    'bg-red-600 hover:bg-red-700 text-white shadow-soft',
  soil:
    'bg-soil hover:bg-[#5d4037] text-white shadow-soft',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2.5 text-sm gap-2',
  lg: 'px-6 py-3 text-base gap-2.5',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
}
