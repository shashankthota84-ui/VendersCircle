// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import BrandLogo from './BrandLogo';
import Button from './Button';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, getDashboardRoute, user } = useAuth();

  return (
    <header className="sticky top-0 z-40 vc-glass border-b border-forest/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <BrandLogo to="/" />

        <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-ink-muted">
          <a href="/#how-it-works" className="hover:text-forest-dark transition">
            How It Works
          </a>
          <a href="/#why-vendorcircle" className="hover:text-forest-dark transition">
            Why VendorCircle
          </a>
          <Link to="/marketplace" className="hover:text-forest-dark transition">
            Marketplace
          </Link>
          <Link to="/suppliers" className="hover:text-forest-dark transition">
            Suppliers
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <Link to={getDashboardRoute()}>
              <Button size="sm">
                Go to {user?.role === 'supplier' ? 'Supplier' : user?.role === 'admin' ? 'Admin' : 'Buyer'} Dashboard
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Join VendorCircle</Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="md:hidden p-2 rounded-xl text-forest-dark hover:bg-mint transition"
          aria-label="Toggle menu"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-forest/10 bg-white px-4 py-4 space-y-3">
          <a
            href="/#how-it-works"
            onClick={() => setOpen(false)}
            className="block py-2 text-sm font-semibold text-ink"
          >
            How It Works
          </a>
          <Link
            to="/marketplace"
            onClick={() => setOpen(false)}
            className="block py-2 text-sm font-semibold text-ink"
          >
            Marketplace
          </Link>
          <Link
            to="/suppliers"
            onClick={() => setOpen(false)}
            className="block py-2 text-sm font-semibold text-ink"
          >
            Suppliers
          </Link>
          <div className="pt-2 flex flex-col gap-2">
            {isAuthenticated ? (
              <Link to={getDashboardRoute()} onClick={() => setOpen(false)}>
                <Button className="w-full">Open Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setOpen(false)}>
                  <Button className="w-full">Join VendorCircle</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
