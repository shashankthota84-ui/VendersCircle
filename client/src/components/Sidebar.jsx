// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Store,
  Users,
  ShoppingBag,
  Truck,
  MessageSquare,
  Star,
  Bell,
  UserCircle,
  LogOut,
  Package,
  Gavel,
  BarChart3,
  ShieldCheck,
  X,
} from 'lucide-react';
import BrandLogo from './BrandLogo';

const MENUS = {
  buyer: [
    { label: 'Dashboard', to: '/buyer/dashboard', icon: LayoutDashboard },
    { label: 'Marketplace', to: '/marketplace', icon: Store },
    { label: 'Group Purchases', to: '/group-orders', icon: Users },
    { label: 'My Orders', to: '/orders', icon: ShoppingBag },
    { label: 'Suppliers', to: '/suppliers', icon: Truck },
    { label: 'Messages', to: '/messages', icon: MessageSquare },
    { label: 'Reviews', to: '/reviews', icon: Star },
    { label: 'Notifications', to: '/notifications', icon: Bell },
    { label: 'Profile', to: '/profile', icon: UserCircle },
  ],
  supplier: [
    { label: 'Dashboard', to: '/supplier/dashboard', icon: LayoutDashboard },
    { label: 'Products', to: '/supplier/products', icon: Package },
    { label: 'Group Opportunities', to: '/supplier/opportunities', icon: Users },
    { label: 'My Bids', to: '/supplier/bids', icon: Gavel },
    { label: 'Orders', to: '/supplier/orders', icon: ShoppingBag },
    { label: 'Messages', to: '/supplier/messages', icon: MessageSquare },
    { label: 'Analytics', to: '/supplier/analytics', icon: BarChart3 },
    { label: 'Profile', to: '/supplier/profile', icon: UserCircle },
  ],
  admin: [
    { label: 'Overview', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Buyers & Users', to: '/admin/users', icon: Users },
    { label: 'Suppliers', to: '/admin/suppliers', icon: ShieldCheck },
    { label: 'Products', to: '/admin/products', icon: Package },
    { label: 'Group Purchases', to: '/admin/group-orders', icon: Store },
    { label: 'Orders', to: '/admin/orders', icon: ShoppingBag },
  ],
};

export default function Sidebar({ role = 'buyer', mobileOpen, onClose, onLogoutClick }) {
  const items = MENUS[role] || MENUS.buyer;

  const navContent = (
    <div className="flex flex-col h-full bg-white border-r border-forest/10 w-64">
      <div className="px-5 h-16 flex items-center justify-between border-b border-forest/10">
        <BrandLogo to="/" size="sm" />
        <button
          type="button"
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg text-ink-muted hover:bg-mint"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                  isActive
                    ? 'bg-forest text-white shadow-soft'
                    : 'text-ink-muted hover:bg-mint/70 hover:text-forest-dark'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>

      <div className="p-3 border-t border-forest/10">
        <button
          type="button"
          onClick={onLogoutClick}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block shrink-0">{navContent}</aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-forest-dark/40" onClick={onClose} />
          <div className="relative z-10 h-full">{navContent}</div>
        </div>
      )}
    </>
  );
}
