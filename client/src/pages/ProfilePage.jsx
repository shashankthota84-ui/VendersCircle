// Part 3 (Pravallika) - Authentication, JWT & Authorization
import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    businessName: user?.businessName || '',
    businessType: user?.businessType || '',
    location: user?.location || '',
    description: user?.description || '',
    priceRange: user?.priceRange || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Business Profile"
      subtitle="Keep your business identity and delivery location up to date"
    >
      <div className="max-w-2xl space-y-6">
        <Card className="flex items-center gap-4">
          <Avatar name={user?.businessName || user?.name} size="xl" online />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-forest-dark">
                {user?.businessName || user?.name}
              </h2>
              {user?.isVerified && (
                <Badge tone="green" icon={ShieldCheck}>
                  Verified
                </Badge>
              )}
            </div>
            <p className="text-xs text-ink-muted mt-0.5">
              {user?.email} • <span className="capitalize">{user?.role}</span>
            </p>
          </div>
        </Card>

        <Card>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-forest-dark mb-1">
                  Contact Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="vc-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-forest-dark mb-1">
                  Business Name
                </label>
                <input
                  type="text"
                  value={form.businessName}
                  onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                  className="vc-input"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-forest-dark mb-1">
                  Business Type
                </label>
                <input
                  type="text"
                  value={form.businessType}
                  onChange={(e) => setForm({ ...form, businessType: e.target.value })}
                  className="vc-input"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-forest-dark mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="vc-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-forest-dark mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="vc-input"
                />
              </div>
              {user?.role === 'supplier' && (
                <div>
                  <label className="block text-xs font-bold text-forest-dark mb-1">
                    Price Range
                  </label>
                  <input
                    type="text"
                    value={form.priceRange}
                    onChange={(e) => setForm({ ...form, priceRange: e.target.value })}
                    placeholder="₹30 - ₹500"
                    className="vc-input"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-forest-dark mb-1">
                About Your Business
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="vc-input"
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" loading={saving}>
                Save Changes
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
}
