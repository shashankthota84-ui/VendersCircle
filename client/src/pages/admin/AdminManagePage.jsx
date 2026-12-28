// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ShieldCheck } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { Badge, Button, Card, CardSkeleton, ConfirmDialog, SearchBar } from '../../components/UI';
import { useDebounce } from '../../hooks/useDebounce';
import { formatDate, formatINR } from '../../utils/formatters';
import api from '../../services/api';

const META = {
  users: { title: 'Users & Businesses', subtitle: 'Manage buyers, suppliers, and account access' },
  suppliers: { title: 'Supplier Verification', subtitle: 'Approve trustworthy suppliers for the green Verified badge' },
  products: { title: 'Products & Categories', subtitle: 'Monitor wholesale listings and category distribution' },
  'group-orders': { title: 'Monitor Group Purchases', subtitle: 'Oversee all active and completed purchasing circles' },
  orders: { title: 'Monitor Orders', subtitle: 'Platform-wide order fulfillment and transaction audit' },
};

export default function AdminManagePage({ section = 'users' }) {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [roleFilter, setRoleFilter] = useState('all');
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState(null);
  const [acting, setActing] = useState(false);

  const debouncedSearch = useDebounce(search, 300);
  const meta = META[section] || META.users;

  const loadData = async () => {
    setLoading(true);
    try {
      if (section === 'users') {
        const { data } = await api.get('/admin/users', { params: { search: debouncedSearch || undefined, role: roleFilter } });
        setItems(data.users || []);
      } else if (section === 'suppliers') {
        const { data } = await api.get('/admin/suppliers', { params: { search: debouncedSearch || undefined } });
        setItems(data.suppliers || []);
      } else if (section === 'products') {
        const [pRes, cRes] = await Promise.all([api.get('/admin/products'), api.get('/admin/categories')]);
        setItems(pRes.data.products || []);
        setCategories(cRes.data.categories || []);
      } else if (section === 'group-orders') {
        const { data } = await api.get('/admin/group-orders');
        setItems(data.groupOrders || []);
      } else if (section === 'orders') {
        const { data } = await api.get('/admin/orders');
        setItems(data.orders || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [section, debouncedSearch, roleFilter]);

  const handleConfirm = async () => {
    if (!target) return;
    setActing(true);
    try {
      if (section === 'users') {
        const { data } = await api.patch(`/admin/users/${target._id}/suspend`);
        toast.success(data.message);
      } else if (section === 'suppliers') {
        const { data } = await api.patch(`/admin/suppliers/${target._id}/verify`, { isVerified: !target.isVerified });
        toast.success(data.message);
      } else if (section === 'products') {
        await api.delete(`/products/${target._id}`);
        toast.success('Product removed.');
      }
      setTarget(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActing(false);
    }
  };

  return (
    <DashboardLayout title={meta.title} subtitle={meta.subtitle}>
      <div className="space-y-5">
        {(section === 'users' || section === 'suppliers') && (
          <div className="bg-white rounded-2xl border border-forest/10 p-4 flex flex-col sm:flex-row justify-between gap-3">
            <SearchBar value={search} onChange={setSearch} placeholder={`Search ${section}...`} className="sm:w-80" />
            {section === 'users' && (
              <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="vc-input w-auto text-xs">
                <option value="all">All Roles</option>
                <option value="buyer">Buyers</option>
                <option value="supplier">Suppliers</option>
                <option value="admin">Admins</option>
              </select>
            )}
          </div>
        )}

        {section === 'products' && categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <Badge key={c.name} tone="green" className="px-3 py-1">
                {c.name}: {c.productCount} (avg {formatINR(c.avgPrice)})
              </Badge>
            ))}
          </div>
        )}

        {loading ? (
          <CardSkeleton count={3} />
        ) : section === 'suppliers' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((s) => (
              <Card key={s._id} className="space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-base text-forest-dark">{s.businessName || s.name}</h3>
                      <p className="text-xs text-ink-muted">{s.location}</p>
                    </div>
                    <Badge tone={s.isVerified ? 'green' : 'amber'}>{s.isVerified ? 'Verified' : 'Pending'}</Badge>
                  </div>
                  <p className="text-xs text-ink-muted line-clamp-2">{s.description}</p>
                  <p className="text-xs font-semibold text-forest-dark">
                    Rating: {s.rating} ★ • Orders: {s.completedOrders} • Reliability: {s.reliabilityScore}%
                  </p>
                </div>
                <Button size="sm" variant={s.isVerified ? 'outline' : 'primary'} onClick={() => setTarget(s)}>
                  <ShieldCheck className="w-4 h-4" />
                  {s.isVerified ? 'Revoke Verification' : 'Verify Supplier'}
                </Button>
              </Card>
            ))}
          </div>
        ) : (
          <Card padding="p-0" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-cream/80 border-b border-forest/10 text-[11px] uppercase tracking-wider text-ink-muted">
                    {section === 'users' && (<><th className="py-3.5 px-4">Business / Name</th><th className="py-3.5 px-4">Email</th><th className="py-3.5 px-4">Role</th><th className="py-3.5 px-4">Location</th><th className="py-3.5 px-4">Status</th><th className="py-3.5 px-4 text-right">Action</th></>)}
                    {section === 'products' && (<><th className="py-3.5 px-4">Product</th><th className="py-3.5 px-4">Category</th><th className="py-3.5 px-4">Supplier</th><th className="py-3.5 px-4">Price</th><th className="py-3.5 px-4">Stock</th><th className="py-3.5 px-4 text-right">Action</th></>)}
                    {section === 'group-orders' && (<><th className="py-3.5 px-4">Product</th><th className="py-3.5 px-4">Organizer</th><th className="py-3.5 px-4">Progress</th><th className="py-3.5 px-4">Target Price</th><th className="py-3.5 px-4">Deadline</th><th className="py-3.5 px-4">Status</th><th className="py-3.5 px-4 text-right">Inspect</th></>)}
                    {section === 'orders' && (<><th className="py-3.5 px-4">Order</th><th className="py-3.5 px-4">Buyer</th><th className="py-3.5 px-4">Supplier</th><th className="py-3.5 px-4">Total</th><th className="py-3.5 px-4">Status</th><th className="py-3.5 px-4">Date</th><th className="py-3.5 px-4 text-right">Track</th></>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest/10">
                  {items.map((row) => (
                    <tr key={row._id} className="hover:bg-cream/40">
                      {section === 'users' && (
                        <>
                          <td className="py-3.5 px-4"><p className="font-bold text-forest-dark">{row.businessName || row.name}</p><p className="text-xs text-ink-muted">{row.name}</p></td>
                          <td className="py-3.5 px-4 text-xs text-ink-muted">{row.email}</td>
                          <td className="py-3.5 px-4"><Badge tone="green" className="capitalize">{row.role}</Badge></td>
                          <td className="py-3.5 px-4 text-xs text-ink-muted">{row.location}</td>
                          <td className="py-3.5 px-4"><Badge tone={row.isSuspended ? 'red' : 'forest'}>{row.isSuspended ? 'Suspended' : 'Active'}</Badge></td>
                          <td className="py-3.5 px-4 text-right">{row.role !== 'admin' && <Button size="sm" variant={row.isSuspended ? 'secondary' : 'outline'} onClick={() => setTarget(row)}>{row.isSuspended ? 'Reinstate' : 'Suspend'}</Button>}</td>
                        </>
                      )}
                      {section === 'products' && (
                        <>
                          <td className="py-3.5 px-4 font-bold text-forest-dark">{row.name}</td>
                          <td className="py-3.5 px-4"><Badge tone="soil">{row.category}</Badge></td>
                          <td className="py-3.5 px-4 text-xs text-ink-muted">{row.supplierId?.businessName || row.supplierId?.name}</td>
                          <td className="py-3.5 px-4 font-semibold">{formatINR(row.price)}/{row.unit}</td>
                          <td className="py-3.5 px-4 text-xs text-ink-muted">{row.stock} {row.unit}</td>
                          <td className="py-3.5 px-4 text-right"><Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => setTarget(row)}>Remove</Button></td>
                        </>
                      )}
                      {section === 'group-orders' && (
                        <>
                          <td className="py-3.5 px-4 font-bold text-forest-dark">{row.product}</td>
                          <td className="py-3.5 px-4 text-xs text-ink-muted">{row.creatorId?.businessName || row.creatorId?.name}</td>
                          <td className="py-3.5 px-4 text-xs font-semibold">{row.currentQuantity} / {row.targetQuantity} {row.unit}</td>
                          <td className="py-3.5 px-4 font-semibold">{formatINR(row.targetPrice)}/{row.unit}</td>
                          <td className="py-3.5 px-4 text-xs text-ink-muted">{formatDate(row.deadline)}</td>
                          <td className="py-3.5 px-4"><Badge tone="green" className="capitalize">{row.status}</Badge></td>
                          <td className="py-3.5 px-4 text-right"><Link to={`/group-orders/${row._id}`}><Button size="sm" variant="outline">View</Button></Link></td>
                        </>
                      )}
                      {section === 'orders' && (
                        <>
                          <td className="py-3.5 px-4 font-bold text-forest-dark">{row.items?.[0]?.product} ({row.items?.[0]?.quantity} {row.items?.[0]?.unit})</td>
                          <td className="py-3.5 px-4 text-xs text-ink-muted">{row.buyerId?.businessName || row.buyerId?.name}</td>
                          <td className="py-3.5 px-4 text-xs text-ink-muted">{row.supplierId?.businessName || row.supplierId?.name}</td>
                          <td className="py-3.5 px-4 font-bold text-forest">{formatINR(row.totalAmount)}</td>
                          <td className="py-3.5 px-4"><Badge tone={row.orderStatus === 'Delivered' ? 'green' : 'soil'}>{row.orderStatus}</Badge></td>
                          <td className="py-3.5 px-4 text-xs text-ink-muted">{formatDate(row.createdAt)}</td>
                          <td className="py-3.5 px-4 text-right"><Link to={`/orders/${row._id}`}><Button size="sm" variant="outline">Inspect</Button></Link></td>
                        </>
                      )}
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
        onConfirm={handleConfirm}
        title={
          section === 'users'
            ? (target?.isSuspended ? 'Reinstate Account?' : 'Suspend Account?')
            : section === 'suppliers'
            ? (target?.isVerified ? 'Revoke Verification?' : 'Verify Supplier?')
            : 'Remove Product?'
        }
        message={
          section === 'users'
            ? `Confirm ${target?.isSuspended ? 'reinstating' : 'suspending'} ${target?.businessName || target?.name}?`
            : section === 'suppliers'
            ? `${target?.isVerified ? 'Remove' : 'Grant'} Verified Supplier badge for ${target?.businessName}?`
            : `Remove "${target?.name}" from the marketplace?`
        }
        confirmLabel={section === 'suppliers' ? (target?.isVerified ? 'Revoke' : 'Verify') : section === 'products' ? 'Remove' : target?.isSuspended ? 'Reinstate' : 'Suspend'}
        variant={section === 'products' || (section === 'users' && !target?.isSuspended) ? 'danger' : 'primary'}
        loading={acting}
      />
    </DashboardLayout>
  );
}
