// Part 2 (Arjun) - Product CRUD APIs & MongoDB Integration
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Package, Plus } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import ProductCard from '../../components/ProductCard';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import { CardSkeleton } from '../../components/LoadingSpinner';
import { PRODUCT_CATEGORIES } from '../../utils/formatters';
import api from '../../services/api';

const EMPTY_FORM = {
  name: '',
  category: 'Grains & Pulses',
  description: '',
  unit: 'kg',
  price: 50,
  minOrderQuantity: 25,
  stock: 500,
  image: '',
};

export default function SupplierProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/products', { params: { mine: 'true' } });
      setProducts(data.products || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setForm({
      name: product.name,
      category: product.category,
      description: product.description || '',
      unit: product.unit,
      price: product.price,
      minOrderQuantity: product.minOrderQuantity,
      stock: product.stock,
      image: product.image || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/products/${editing._id}`, form);
        toast.success('Product updated!');
      } else {
        await api.post('/products', form);
        toast.success('Product added to marketplace!');
      }
      setModalOpen(false);
      fetchProducts();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget._id}`);
      toast.success('Product deleted.');
      setDeleteTarget(null);
      fetchProducts();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      title="My Products"
      subtitle="Add and manage your wholesale agricultural and supply catalog"
      actions={
        <Button onClick={openAdd}>
          <Plus className="w-4 h-4" />
          Add Product
        </Button>
      }
    >
      {loading ? (
        <CardSkeleton count={3} />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Start adding products to your marketplace."
          description="List your grains, fresh produce, oils, or packaging so local business circles can discover your catalog."
          actionLabel="Add First Product"
          onAction={openAdd}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((p) => (
            <ProductCard
              key={p._id}
              product={p}
              isSupplierOwner
              onEdit={openEdit}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Product' : 'Add New Product'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">
              Product Name *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Organic Basmati Rice"
              className="vc-input"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-forest-dark mb-1">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="vc-input"
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-forest-dark mb-1">Unit *</label>
              <input
                type="text"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                placeholder="kg / L / box"
                className="vc-input"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-forest-dark mb-1">
                Price (₹) *
              </label>
              <input
                type="number"
                min="1"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className="vc-input"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-forest-dark mb-1">MOQ *</label>
              <input
                type="number"
                min="1"
                value={form.minOrderQuantity}
                onChange={(e) =>
                  setForm({ ...form, minOrderQuantity: Number(e.target.value) })
                }
                className="vc-input"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-forest-dark mb-1">Stock *</label>
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                className="vc-input"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">
              Image URL (optional)
            </label>
            <input
              type="url"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              className="vc-input"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="vc-input"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? 'Update Product' : 'Add Product'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Product?"
        message={`Are you sure you want to remove "${deleteTarget?.name}" from your wholesale catalog?`}
        confirmLabel="Delete Product"
        variant="danger"
        loading={deleting}
      />
    </DashboardLayout>
  );
}
