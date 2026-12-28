// Part 3 (Pravallika) - Authentication, JWT & Authorization
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Eye, EyeOff, Lock, Mail, Sprout, ArrowRight } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import Button from '../components/Button';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { label: 'Buyer Demo', email: 'buyer@vendorcircle.in', pass: 'Demo@123', role: 'SpiceRoute Bistro' },
  { label: 'Supplier Demo', email: 'supplier@vendorcircle.in', pass: 'Demo@123', role: 'GreenLeaf Agro' },
  { label: 'Admin Demo', email: 'admin@vendorcircle.in', pass: 'Admin@123', role: 'Operations' },
];

export default function LoginPage() {
  const { login, getDashboardRoute } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.businessName || user.name}!`);
      navigate(getDashboardRoute(user.role));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const quickFillDemo = async (demo) => {
    setEmail(demo.email);
    setPassword(demo.pass);
    setLoading(true);
    try {
      const user = await login(demo.email, demo.pass);
      toast.success(`Signed in as ${demo.label} (${user.businessName || user.name})`);
      navigate(getDashboardRoute(user.role));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BrandLogo showTagline size="lg" />
          </div>
          <h1 className="text-2xl font-extrabold text-forest-dark pt-2">
            Sign in to your circle
          </h1>
          <p className="text-sm text-ink-muted">
            Manage group purchases, live supplier bids, and deliveries.
          </p>
        </div>

        <Card padding="p-6 sm:p-8" className="border-forest/15">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-forest-dark mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@business.in"
                  className="vc-input pl-11"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-forest-dark">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-forest hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="vc-input pl-11 pr-11"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-forest-dark"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              Sign In
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          {/* Hackathon Demo Quick Login */}
        </Card>

        <p className="text-center text-sm text-ink-muted">
          New to VendorCircle?{' '}
          <Link to="/register" className="font-bold text-forest hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
