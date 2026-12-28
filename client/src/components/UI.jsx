// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
// Consolidated UI Kit: Avatar, Badge, BrandLogo, Button, Card, ConfirmDialog, EmptyState, LoadingSpinner, Modal, ProgressBar, SearchBar
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Loader2, Search, Sprout, X } from 'lucide-react';
import { getInitials } from '../utils/formatters';

export function BrandLogo({ showTagline = false, to = '/', size = 'md', dark = false }) {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  const content = (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className={`${iconSize} rounded-2xl bg-forest-dark flex items-center justify-center shadow-soft`}>
        <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none">
          <circle cx="20" cy="20" r="14" stroke="#76B852" strokeWidth="2.5" strokeDasharray="66 12" strokeLinecap="round" />
          <path d="M27.5 12.5C21 12.5 14.5 16.5 14 24.5C14 24.5 19.5 26 24.5 21.5C27.5 18.8 28 15 27.5 12.5Z" fill="#E8F5E9" />
          <path d="M13 27C15.5 23.5 19.5 19.5 25 16" stroke="#236B45" strokeWidth="2" strokeLinecap="round" />
          <circle cx="20" cy="6" r="2.2" fill="#E8F5E9" />
          <circle cx="9" cy="27.5" r="2" fill="#76B852" />
        </svg>
      </div>
      <div className="leading-tight">
        <span className={`${textSize} font-extrabold tracking-tight ${dark ? 'text-white' : 'text-forest-dark'}`}>
          Vendor<span className={dark ? 'text-leaf-fresh' : 'text-forest'}>Circle</span>
        </span>
        {showTagline && (
          <p className={`text-[11px] font-medium tracking-wide ${dark ? 'text-mint/80' : 'text-soil'}`}>
            Grow Together. Buy Smarter.
          </p>
        )}
      </div>
    </div>
  );

  return to ? <Link to={to}>{content}</Link> : content;
}

const BTN_VARIANTS = {
  primary: 'bg-forest hover:bg-forest-dark text-white shadow-soft hover:shadow-card active:scale-[0.99]',
  secondary: 'bg-mint hover:bg-[#d5ecd7] text-forest-dark border border-leaf/20',
  outline: 'bg-white hover:bg-mint/40 text-forest-dark border border-forest/20',
  ghost: 'bg-transparent hover:bg-mint/60 text-forest-dark',
  danger: 'bg-red-600 hover:bg-red-700 text-white shadow-soft',
  soil: 'bg-soil hover:bg-[#5d4037] text-white shadow-soft',
};

const BTN_SIZES = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2.5 text-sm gap-2',
  lg: 'px-6 py-3 text-base gap-2.5',
};

export function Button({ children, variant = 'primary', size = 'md', loading = false, disabled = false, className = '', type = 'button', ...props }) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${BTN_VARIANTS[variant] || BTN_VARIANTS.primary} ${BTN_SIZES[size] || BTN_SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
}

export function Card({ children, hover = false, className = '', padding = 'p-5', ...props }) {
  return (
    <div
      className={`bg-white rounded-2xl border border-forest/10 shadow-soft ${hover ? 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card hover:border-leaf/30' : ''} ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

const BADGE_TONES = {
  green: 'bg-mint text-forest-dark border-leaf/25',
  forest: 'bg-forest text-white border-forest-dark',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  soil: 'bg-cream-beige text-soil border-soil/20',
  red: 'bg-red-50 text-red-700 border-red-200',
  gray: 'bg-gray-100 text-gray-700 border-gray-200',
};

export function Badge({ children, tone = 'green', className = '', icon: Icon }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${BADGE_TONES[tone] || BADGE_TONES.green} ${className}`}>
      {Icon && <Icon className="w-3.5 h-3.5" />}
      {children}
    </span>
  );
}

export function Avatar({ name, src, size = 'md', online = false }) {
  const sizes = { xs: 'w-7 h-7 text-[10px]', sm: 'w-9 h-9 text-xs', md: 'w-11 h-11 text-sm', lg: 'w-14 h-14 text-base', xl: 'w-20 h-20 text-xl' };
  return (
    <div className="relative inline-flex shrink-0">
      {src ? (
        <img src={src} alt={name} className={`${sizes[size] || sizes.md} rounded-full object-cover border-2 border-mint`} />
      ) : (
        <div className={`${sizes[size] || sizes.md} rounded-full bg-mint text-forest-dark font-bold flex items-center justify-center border border-leaf/25`}>
          {getInitials(name)}
        </div>
      )}
      {online && <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-leaf-fresh border-2 border-white" title="Online" />}
    </div>
  );
}

export function ProgressBar({ value = 0, max = 100, showLabel = false, height = 'h-2.5' }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between text-xs font-semibold text-forest-dark mb-1">
          <span>{pct}% filled</span>
          <span className="text-ink-muted">{value} / {max}</span>
        </div>
      )}
      <div className={`w-full ${height} bg-mint rounded-full overflow-hidden border border-leaf/15`}>
        <div className="h-full rounded-full bg-gradient-to-r from-forest via-leaf to-leaf-fresh transition-all duration-700" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function SearchBar({ value, onChange, placeholder = 'Search...', className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="vc-input pl-10 pr-9" />
      {value && (
        <button type="button" onClick={() => onChange('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-forest-dark" aria-label="Clear search">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export function Modal({ isOpen, onClose, title, subtitle, children, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    const handleEsc = (e) => { if (e.key === 'Escape' && isOpen) onClose?.(); };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div onClick={onClose} className="fixed inset-0 bg-forest-dark/45 backdrop-blur-xs" />
      <div className={`relative z-10 w-full ${maxWidth} bg-white rounded-3xl border border-forest/15 shadow-card overflow-hidden my-auto`}>
        {(title || onClose) && (
          <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-forest/10 bg-cream/60">
            <div>
              {title && <h3 className="text-lg font-bold text-forest-dark">{title}</h3>}
              {subtitle && <p className="text-xs text-ink-muted mt-0.5">{subtitle}</p>}
            </div>
            {onClose && (
              <button type="button" onClick={onClose} className="p-1.5 rounded-xl text-ink-muted hover:text-forest-dark hover:bg-mint transition" aria-label="Close modal">
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        )}
        <div className="p-6 max-h-[82vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({ isOpen, onClose, onConfirm, title = 'Confirm Action', message = 'Are you sure?', confirmLabel = 'Confirm', cancelLabel = 'Cancel', variant = 'primary', loading = false, children }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-md">
      <div className="space-y-4">
        {variant === 'danger' && (
          <div className="w-11 h-11 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        )}
        <p className="text-sm text-ink-muted leading-relaxed">{message}</p>
        {children}
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onClose} disabled={loading}>{cancelLabel}</Button>
          <Button variant={variant === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
        </div>
      </div>
    </Modal>
  );
}

export function EmptyState({ icon: Icon = Sprout, title = 'Nothing here yet', description = 'Get started by creating a new entry.', actionLabel, onAction }) {
  return (
    <div className="bg-white rounded-3xl border border-dashed border-leaf/35 p-10 text-center max-w-lg mx-auto my-6">
      <div className="w-14 h-14 rounded-2xl bg-mint text-forest flex items-center justify-center mx-auto mb-4">
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-bold text-forest-dark mb-1.5">{title}</h3>
      <p className="text-sm text-ink-muted mb-5 leading-relaxed">{description}</p>
      {actionLabel && onAction && <Button onClick={onAction}>{actionLabel}</Button>}
    </div>
  );
}

export function LoadingSpinner({ label = 'Growing your marketplace view...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-12 h-12 rounded-2xl bg-mint flex items-center justify-center text-forest animate-pulse mb-3">
        <Sprout className="w-6 h-6" />
      </div>
      <p className="text-sm font-medium text-forest-dark">{label}</p>
    </div>
  );
}

export function CardSkeleton({ count = 3 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl border border-forest/10 p-5 animate-pulse space-y-3">
          <div className="h-36 bg-mint/60 rounded-xl" />
          <div className="h-4 bg-mint rounded w-3/4" />
          <div className="h-3 bg-cream-beige rounded w-1/2" />
          <div className="h-2.5 bg-mint/70 rounded-full w-full" />
        </div>
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="bg-white rounded-2xl p-5 border border-forest/10 space-y-3">
            <div className="h-4 bg-mint rounded w-1/2" />
            <div className="h-8 bg-mint/70 rounded w-1/3" />
          </div>
        ))}
      </div>
      <CardSkeleton count={3} />
    </div>
  );
}
