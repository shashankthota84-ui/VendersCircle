// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3, Bell, Gavel, LayoutDashboard, LogOut, Menu, MessageSquare,
  Package, Search, ShieldCheck, ShoppingBag, Star, Store, Truck, UserCircle, Users, X,
} from 'lucide-react';
import { Avatar, Badge, BrandLogo, ConfirmDialog } from '../components/UI';
import NotificationDropdown from '../components/NotificationDropdown';
import { useAuth } from '../context/AuthContext';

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

export default function DashboardLayout({ children, title, subtitle, actions }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [topSearch, setTopSearch] = useState('');

  const items = MENUS[user?.role] || MENUS.buyer;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!topSearch.trim()) return;
    const target =
      user?.role === 'supplier' ? '/supplier/opportunities' : user?.role === 'admin' ? '/admin/users' : '/marketplace';
    navigate(`${target}?search=${encodeURIComponent(topSearch.trim())}`);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-forest/10 w-64">
      <div className="px-5 h-16 flex items-center justify-between border-b border-forest/10">
        <BrandLogo to="/" size="sm" />
        <button type="button" onClick={() => setMobileOpen(false)} className="lg:hidden p-1.5 rounded-lg text-ink-muted hover:bg-mint" aria-label="Close sidebar">
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {items.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                isActive ? 'bg-forest text-white shadow-soft' : 'text-ink-muted hover:bg-mint/70 hover:text-forest-dark'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
      <div className="p-3 border-t border-forest/10">
        <button type="button" onClick={() => setLogoutOpen(true)} className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition">
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-cream overflow-x-hidden">
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-forest-dark/40" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-forest/10 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button type="button" onClick={() => setMobileOpen(true)} className="lg:hidden p-2 rounded-xl text-forest-dark hover:bg-mint" aria-label="Open menu">
              <Menu className="w-5 h-5" />
            </button>
            <form onSubmit={handleSearchSubmit} className="hidden sm:block relative w-64 md:w-80">
              <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={topSearch}
                onChange={(e) => setTopSearch(e.target.value)}
                placeholder="Search products, groups, suppliers..."
                className="w-full rounded-xl border border-forest/15 bg-cream/60 pl-9 pr-3 py-1.5 text-sm focus:bg-white focus:border-forest focus:outline-none focus:ring-2 focus:ring-leaf/25"
              />
            </form>
          </div>

          <div className="flex items-center gap-3">
            <NotificationDropdown />
            <button
              type="button"
              onClick={() => navigate(user?.role === 'supplier' ? '/supplier/profile' : user?.role === 'admin' ? '/admin/dashboard' : '/profile')}
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-mint/50 transition text-left"
            >
              <Avatar name={user?.businessName || user?.name} size="sm" online />
              <div className="hidden md:block leading-tight">
                <p className="text-xs font-bold text-forest-dark max-w-[140px] truncate">{user?.businessName || user?.name}</p>
                <Badge tone="green" className="text-[10px] py-0 px-1.5 capitalize mt-0.5">{user?.role}</Badge>
              </div>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {(title || actions) && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                {title && <h1 className="text-2xl font-extrabold text-forest-dark">{title}</h1>}
                {subtitle && <p className="text-sm text-ink-muted mt-0.5">{subtitle}</p>}
              </div>
              {actions && <div className="flex items-center gap-2.5 flex-wrap">{actions}</div>}
            </div>
          )}
          {children}
        </main>
      </div>

      <ConfirmDialog
        isOpen={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={() => { logout(); setLogoutOpen(false); navigate('/login'); }}
        title="Sign out of VendorCircle?"
        message="You can sign back in anytime to manage your purchasing circles and live bids."
        confirmLabel="Logout"
        variant="danger"
      />
    </div>
  );
}
