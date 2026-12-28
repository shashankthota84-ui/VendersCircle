// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import ConfirmDialog from '../../components/ConfirmDialog';
import { CardSkeleton } from '../../components/LoadingSpinner';
import { formatINR } from '../../utils/formatters';
import api from '../../services/api';

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        api.get('/admin/products'),
        api.get('/admin/categories'),
      ]);
      setProducts(pRes.data.products || []);
      setCategories(cRes.data.categories || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget._id}`);
      toast.success('Product removed.');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      title="Products & Categories"
      subtitle="Monitor wholesale listings and category distribution"
    >
      {loading ? (
        <CardSkeleton count={3} />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <Badge key={c.name} tone="green" className="px-3 py-1">
                {c.name}: {c.productCount} (avg {formatINR(c.avgPrice)})
              </Badge>
            ))}
          </div>

          <Card padding="p-0" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-cream/80 border-b border-forest/10 text-[11px] uppercase tracking-wider text-ink-muted">
                    <th className="py-3.5 px-4">Product</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Supplier</th>
                    <th className="py-3.5 px-4">Price</th>
                    <th className="py-3.5 px-4">Stock</th>
                    <th className="py-3.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest/10">
                  {products.map((p) => (
                    <tr key={p._id} className="hover:bg-cream/40">
                      <td className="py-3.5 px-4 font-bold text-forest-dark">{p.name}</td>
                      <td className="py-3.5 px-4">
                        <Badge tone="soil">{p.category}</Badge>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-ink-muted">
                        {p.supplierId?.businessName || p.supplierId?.name}
                      </td>
                      <td className="py-3.5 px-4 font-semibold">
                        {formatINR(p.price)}/{p.unit}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-ink-muted">
                        {p.stock} {p.unit}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 border-red-200 hover:bg-red-50"
                          onClick={() => setDeleteTarget(p)}
                        >
                          Remove
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Remove Product?"
        message={`Remove "${deleteTarget?.name}" from the marketplace?`}
        confirmLabel="Remove"
        variant="danger"
        loading={deleting}
      />
    </DashboardLayout>
  );
}
