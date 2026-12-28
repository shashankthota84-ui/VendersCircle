// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import SearchBar from '../../components/SearchBar';
import ConfirmDialog from '../../components/ConfirmDialog';
import { CardSkeleton } from '../../components/LoadingSpinner';
import { useDebounce } from '../../hooks/useDebounce';
import api from '../../services/api';

export default function AdminUsersPage() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [roleFilter, setRoleFilter] = useState('all');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState(null);
  const [acting, setActing] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users', {
        params: {
          search: debouncedSearch || undefined,
          role: roleFilter,
        },
      });
      setUsers(data.users || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [debouncedSearch, roleFilter]);

  const handleToggleSuspend = async () => {
    if (!target) return;
    setActing(true);
    try {
      const { data } = await api.patch(`/admin/users/${target._id}/suspend`);
      toast.success(data.message);
      setTarget(null);
      loadUsers();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActing(false);
    }
  };

  return (
    <DashboardLayout
      title="Users & Businesses"
      subtitle="Manage buyers, suppliers, and account access across VendorCircle"
    >
      <div className="space-y-5">
        <div className="bg-white rounded-2xl border border-forest/10 p-4 flex flex-col sm:flex-row justify-between gap-3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by name, email, or business..."
            className="sm:w-80"
          />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="vc-input w-auto text-xs"
          >
            <option value="all">All Roles</option>
            <option value="buyer">Buyers</option>
            <option value="supplier">Suppliers</option>
            <option value="admin">Admins</option>
          </select>
        </div>

        {loading ? (
          <CardSkeleton count={3} />
        ) : (
          <Card padding="p-0" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-cream/80 border-b border-forest/10 text-[11px] uppercase tracking-wider text-ink-muted">
                    <th className="py-3.5 px-4">Business / Name</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-4">Location</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest/10">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-cream/40">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-forest-dark">{u.businessName || u.name}</p>
                        <p className="text-xs text-ink-muted">{u.name}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-ink-muted">{u.email}</td>
                      <td className="py-3.5 px-4">
                        <Badge tone="green" className="capitalize">
                          {u.role}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-ink-muted">{u.location}</td>
                      <td className="py-3.5 px-4">
                        <Badge tone={u.isSuspended ? 'red' : 'forest'}>
                          {u.isSuspended ? 'Suspended' : 'Active'}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {u.role !== 'admin' && (
                          <Button
                            size="sm"
                            variant={u.isSuspended ? 'secondary' : 'outline'}
                            onClick={() => setTarget(u)}
                          >
                            {u.isSuspended ? 'Reinstate' : 'Suspend'}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(target)}
        onClose={() => setTarget(null)}
        onConfirm={handleToggleSuspend}
        title={target?.isSuspended ? 'Reinstate Account?' : 'Suspend Account?'}
        message={
          target?.isSuspended
            ? `Restore platform access for ${target?.businessName || target?.name}?`
            : `Suspend ${target?.businessName || target?.name}? They will be blocked from logging in.`
        }
        confirmLabel={target?.isSuspended ? 'Reinstate' : 'Suspend User'}
        variant={target?.isSuspended ? 'primary' : 'danger'}
        loading={acting}
      />
    </DashboardLayout>
  );
}
