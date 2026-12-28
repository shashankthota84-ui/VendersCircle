// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import SearchBar from '../../components/SearchBar';
import ConfirmDialog from '../../components/ConfirmDialog';
import { CardSkeleton } from '../../components/LoadingSpinner';
import { useDebounce } from '../../hooks/useDebounce';
import api from '../../services/api';

export default function AdminSuppliersPage() {
  const [search, setSearch] = useState('');
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState(null);
  const [acting, setActing] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const loadSuppliers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/suppliers', {
        params: { search: debouncedSearch || undefined },
      });
      setSuppliers(data.suppliers || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, [debouncedSearch]);

  const handleVerify = async () => {
    if (!target) return;
    setActing(true);
    try {
      const { data } = await api.patch(`/admin/suppliers/${target._id}/verify`, {
        isVerified: !target.isVerified,
      });
      toast.success(data.message);
      setTarget(null);
      loadSuppliers();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActing(false);
    }
  };

  return (
    <DashboardLayout
      title="Supplier Verification"
      subtitle="Verify trustworthy agricultural & wholesale suppliers for the green badge"
    >
      <div className="space-y-5">
        <div className="bg-white rounded-2xl border border-forest/10 p-4">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search suppliers..."
            className="sm:w-80"
          />
        </div>

        {loading ? (
          <CardSkeleton count={3} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {suppliers.map((s) => (
              <Card key={s._id} className="space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-base text-forest-dark">
                        {s.businessName || s.name}
                      </h3>
                      <p className="text-xs text-ink-muted">{s.location}</p>
                    </div>
                    <Badge tone={s.isVerified ? 'green' : 'amber'}>
                      {s.isVerified ? 'Verified' : 'Pending'}
                    </Badge>
                  </div>
                  <p className="text-xs text-ink-muted line-clamp-2">{s.description}</p>
                  <p className="text-xs font-semibold text-forest-dark">
                    Rating: {s.rating} ★ • Orders: {s.completedOrders} • Reliability:{' '}
                    {s.reliabilityScore}%
                  </p>
                </div>

                <Button
                  size="sm"
                  variant={s.isVerified ? 'outline' : 'primary'}
                  onClick={() => setTarget(s)}
                >
                  <ShieldCheck className="w-4 h-4" />
                  {s.isVerified ? 'Revoke Verification' : 'Verify Supplier'}
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(target)}
        onClose={() => setTarget(null)}
        onConfirm={handleVerify}
        title={target?.isVerified ? 'Revoke Verification Badge?' : 'Verify Supplier?'}
        message={
          target?.isVerified
            ? `Remove Verified badge from ${target?.businessName}?`
            : `Grant the VendorCircle Verified Supplier badge to ${target?.businessName}? They will be notified immediately.`
        }
        confirmLabel={target?.isVerified ? 'Revoke' : 'Approve & Verify'}
        loading={acting}
      />
    </DashboardLayout>
  );
}
