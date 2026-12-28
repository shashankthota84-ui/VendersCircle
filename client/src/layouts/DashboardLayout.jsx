// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Search } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import NotificationDropdown from '../components/NotificationDropdown';
import Avatar from '../components/Avatar';
import ConfirmDialog from '../components/ConfirmDialog';
import Badge from '../components/Badge';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout({ children, title, subtitle, actions }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [topSearch, setTopSearch] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!topSearch.trim()) return;
    if (user?.role === 'supplier') {
      navigate(`/supplier/opportunities?search=${encodeURIComponent(topSearch.trim())}`);
    } else if (user?.role === 'admin') {
      navigate(`/admin/users?search=${encodeURIComponent(topSearch.trim())}`);
    } else {
      navigate(`/marketplace?search=${encodeURIComponent(topSearch.trim())}`);
    }
  };

  const handleConfirmLogout = () => {
    logout();
    setLogoutOpen(false);
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-cream overflow-x-hidden">
      <Sidebar
        role={user?.role}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onLogoutClick={() => setLogoutOpen(true)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-forest/10 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl text-forest-dark hover:bg-mint"
              aria-label="Open menu"
            >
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
              onClick={() =>
                navigate(
                  user?.role === 'supplier'
                    ? '/supplier/profile'
                    : user?.role === 'admin'
                    ? '/admin/dashboard'
                    : '/profile'
                )
              }
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-mint/50 transition text-left"
            >
              <Avatar name={user?.businessName || user?.name} size="sm" online />
              <div className="hidden md:block leading-tight">
                <p className="text-xs font-bold text-forest-dark max-w-[140px] truncate">
                  {user?.businessName || user?.name}
                </p>
                <Badge tone="green" className="text-[10px] py-0 px-1.5 capitalize mt-0.5">
                  {user?.role}
                </Badge>
              </div>
            </button>
          </div>
        </header>

        {/* Page Content */}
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
        onConfirm={handleConfirmLogout}
        title="Sign out of VendorCircle?"
        message="You can sign back in anytime to manage your purchasing circles and live bids."
        confirmLabel="Logout"
        variant="danger"
      />
    </div>
  );
}
