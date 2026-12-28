// Part 2 (Arjun) - Product CRUD APIs & MongoDB Integration
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowRight, Leaf, Mail, MapPin, Phone } from 'lucide-react';
import { BrandLogo, Button } from './UI';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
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

export function Footer() {
  return (
    <footer className="bg-forest-dark text-white mt-16 border-t border-leaf/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1 space-y-3">
            <BrandLogo showTagline dark to="/" />
            <p className="text-sm text-mint/80 leading-relaxed">
              Empowering restaurants, grocers, cafes, and local shops to combine purchasing power
              and source transparently from verified agricultural & wholesale suppliers.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-leaf-fresh mb-3">
              Platform
            </h4>
            <ul className="space-y-2 text-sm text-mint/80">
              <li>
                <a href="/#how-it-works" className="hover:text-white transition">
                  How It Works
                </a>
              </li>
              <li>
                <Link to="/marketplace" className="hover:text-white transition">
                  Marketplace
                </Link>
              </li>
              <li>
                <Link to="/suppliers" className="hover:text-white transition">
                  Suppliers
                </Link>
              </li>
              <li>
                <a href="/#why-vendorcircle" className="hover:text-white transition">
                  About
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-leaf-fresh mb-3">
              Legal & Trust
            </h4>
            <ul className="space-y-2 text-sm text-mint/80">
              <li>
                <Link to="/register" className="hover:text-white transition">
                  Contact Us
                </Link>
              </li>
              <li>
                <a href="/#why-vendorcircle" className="hover:text-white transition">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-white transition">
                  Terms of Service
                </a>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition">
                  Supplier Verification
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-leaf-fresh mb-3">
              Connect
            </h4>
            <ul className="space-y-2.5 text-sm text-mint/80">
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-leaf-fresh shrink-0" />
                Bengaluru Agro-Tech Hub, India
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-leaf-fresh shrink-0" />
                hello@vendorcircle.in
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-leaf-fresh shrink-0" />
                +91 80 4123 9800
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-mint/70">
          <p>© {new Date().getFullYear()} VendorCircle. Built on the MERN Stack for Sustainable Commerce.</p>
          <div className="flex items-center gap-2">
            <Leaf className="w-4 h-4 text-leaf-fresh" />
            <span>Grow Together. Buy Smarter.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
