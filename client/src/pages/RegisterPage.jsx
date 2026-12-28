// Part 3 (Pravallika) - Authentication, JWT & Authorization
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Building2, MapPin, Phone, Store, Truck, User, Mail, Lock } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import Button from '../components/Button';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register, getDashboardRoute } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('buyer');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    businessName: '',
    businessType: 'Restaurant',
    location: 'Bengaluru, Karnataka',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password || !form.businessName) {
      toast.error('Please complete all required fields.');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const user = await register({ ...form, role });
      toast.success('Welcome to VendorCircle! Your account is ready.');
      navigate(getDashboardRoute(user.role));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col justify-center py-10 px-4 sm:px-6">
      <div className="max-w-xl w-full mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BrandLogo showTagline size="lg" />
          </div>
          <h1 className="text-2xl font-extrabold text-forest-dark pt-2">
            Join the VendorCircle Ecosystem
          </h1>
          <p className="text-sm text-ink-muted">
            Select your role to start group buying or competing on wholesale bids.
          </p>
        </div>

        <Card padding="p-6 sm:p-8" className="border-forest/15">
          {/* Role Selector */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              onClick={() => {
                setRole('buyer');
                setForm((f) => ({ ...f, businessType: 'Restaurant' }));
              }}
              className={`p-4 rounded-2xl border-2 text-left transition ${
                role === 'buyer'
                  ? 'border-forest bg-mint/45 shadow-xs'
                  : 'border-forest/10 bg-cream/50 hover:border-leaf/30'
              }`}
            >
              <Store
                className={`w-6 h-6 mb-2 ${role === 'buyer' ? 'text-forest' : 'text-ink-muted'}`}
              />
              <p className="font-bold text-sm text-forest-dark">I&apos;m a Business</p>
              <p className="text-[11px] text-ink-muted mt-0.5">
                Restaurant, cafe, grocer, bakery, or retailer
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setRole('supplier');
                setForm((f) => ({ ...f, businessType: 'Wholesale Supplier' }));
              }}
              className={`p-4 rounded-2xl border-2 text-left transition ${
                role === 'supplier'
                  ? 'border-forest bg-mint/45 shadow-xs'
                  : 'border-forest/10 bg-cream/50 hover:border-leaf/30'
              }`}
            >
              <Truck
                className={`w-6 h-6 mb-2 ${role === 'supplier' ? 'text-forest' : 'text-ink-muted'}`}
              />
              <p className="font-bold text-sm text-forest-dark">I&apos;m a Supplier</p>
              <p className="text-[11px] text-ink-muted mt-0.5">
                Farm collective, distributor, or wholesaler
              </p>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-forest-dark mb-1">
                  Your Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Aarav Mehta"
                    className="vc-input pl-11"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-dark mb-1">
                  Business Name *
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    placeholder={role === 'supplier' ? 'GreenLeaf Farms' : 'SpiceRoute Bistro'}
                    className="vc-input pl-11"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-forest-dark mb-1">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="team@business.in"
                    className="vc-input pl-11"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-dark mb-1">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98450 00000"
                    className="vc-input pl-11"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-forest-dark mb-1">
                  Business Category
                </label>
                <select
                  value={form.businessType}
                  onChange={(e) => setForm({ ...form, businessType: e.target.value })}
                  className="vc-input"
                >
                  {role === 'buyer' ? (
                    <>
                      <option>Restaurant</option>
                      <option>Grocery Store</option>
                      <option>Cafe &amp; Bakery</option>
                      <option>Hotel</option>
                      <option>Small Retailer</option>
                      <option>Farm Business</option>
                    </>
                  ) : (
                    <>
                      <option>Wholesale Supplier</option>
                      <option>Agricultural Collective / FPO</option>
                      <option>Farm Producer</option>
                      <option>Packaging &amp; Staples Distributor</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-dark mb-1">
                  City / Area *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="Indiranagar, Bengaluru"
                    className="vc-input pl-11"
                    required
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-forest-dark mb-1">
                Password * (min 6 characters)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Create a strong password"
                  className="vc-input pl-11"
                  required
                  minLength={6}
                />
              </div>
            </div>

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              Create {role === 'supplier' ? 'Supplier' : 'Business'} Account
            </Button>
          </form>
        </Card>

        <p className="text-center text-sm text-ink-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-forest hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
