// Part 3 (Pravallika) - Authentication, JWT & Authorization
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, KeyRound, Mail } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import Card from '../components/Card';
import Button from '../components/Button';
import api from '../services/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [verified, setVerified] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = verified ? { email, newPassword } : { email };
      const { data } = await api.post('/auth/forgot-password', payload);
      toast.success(data.message);
      if (!verified) {
        setVerified(true);
      } else {
        navigate('/login');
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col justify-center py-12 px-4">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="text-center">
          <div className="flex justify-center">
            <BrandLogo size="lg" />
          </div>
          <h1 className="text-2xl font-extrabold text-forest-dark mt-4">Reset Password</h1>
          <p className="text-sm text-ink-muted mt-1">
            Verify your registered email to set a new password.
          </p>
        </div>

        <Card padding="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-forest-dark mb-1.5">
                Registered Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@business.in"
                  className="vc-input pl-11"
                  disabled={verified}
                  required
                />
              </div>
            </div>

            {verified && (
              <div>
                <label className="block text-xs font-bold text-forest-dark mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="vc-input pl-11"
                    minLength={6}
                    required
                  />
                </div>
              </div>
            )}

            <Button type="submit" className="w-full" loading={loading}>
              {verified ? 'Update Password' : 'Verify Account'}
            </Button>
          </form>

          <div className="mt-5 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Sign In
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
