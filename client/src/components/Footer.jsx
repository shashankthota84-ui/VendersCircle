// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import { Leaf, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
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
