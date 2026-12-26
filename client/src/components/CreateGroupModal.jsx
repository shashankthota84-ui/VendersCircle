// Part 4 - Realtime Socket.IO & Frontend Core UI Kit
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { CheckCircle2, Sprout } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';
import api from '../services/api';
import { PRODUCT_CATEGORIES } from '../utils/formatters';

export default function CreateGroupModal({
  isOpen,
  onClose,
  initialProduct = null,
  onCreated,
}) {
  const navigate = useNavigate();
  const defaultDeadline = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0];

  const [form, setForm] = useState({
    product: '',
    category: 'Grains & Pulses',
    targetQuantity: 500,
    initialQuantity: 100,
    unit: 'kg',
    targetPrice: 45,
    deadline: defaultDeadline,
    deliveryLocation: 'Indiranagar, Bengaluru',
    description: '',
    minContribution: 25,
    image: '',
  });
  const [loading, setLoading] = useState(false);
  const [createdGroup, setCreatedGroup] = useState(null);

  useEffect(() => {
    if (initialProduct) {
      setForm((prev) => ({
        ...prev,
        product: initialProduct.name || prev.product,
        category: initialProduct.category || prev.category,
        unit: initialProduct.unit || prev.unit,
        targetPrice: Math.max(1, Math.round((initialProduct.price || 50) * 0.9)),
        minContribution: initialProduct.minOrderQuantity || 25,
        targetQuantity: Math.max(200, (initialProduct.minOrderQuantity || 50) * 6),
        image: initialProduct.image || '',
      }));
    }
  }, [initialProduct]);

  const handleClose = () => {
    setCreatedGroup(null);
    onClose?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.product || !form.targetQuantity || !form.targetPrice || !form.deliveryLocation) {
      toast.error('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/group-orders', form);
      setCreatedGroup(data.groupOrder);
      onCreated?.(data.groupOrder);
      toast.success('Group purchase created!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (createdGroup) {
    return (
      <Modal isOpen={isOpen} onClose={handleClose} maxWidth="max-w-md">
        <div className="text-center py-4 space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-mint text-forest flex items-center justify-center mx-auto animate-bounce">
            <Sprout className="w-8 h-8" />
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-forest bg-mint px-3 py-1 rounded-full">
            <CheckCircle2 className="w-4 h-4" />
            Live on Marketplace
          </div>
          <h3 className="text-2xl font-extrabold text-forest-dark">
            Group Purchase Created!
          </h3>
          <p className="text-sm text-ink-muted leading-relaxed">
            Your purchasing circle for <span className="font-bold text-ink">{createdGroup.product}</span> is now open for other businesses to join.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Button variant="outline" onClick={handleClose}>
              Stay Here
            </Button>
            <Button
              onClick={() => {
                const id = createdGroup._id;
                handleClose();
                navigate(`/group-orders/${id}`);
              }}
            >
              View Group
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Create Group Purchase"
      subtitle="Combine your requirement with local businesses to unlock wholesale bids"
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">
              Product Name *
            </label>
            <input
              type="text"
              value={form.product}
              onChange={(e) => setForm({ ...form, product: e.target.value })}
              placeholder="e.g., Aged Sona Masoori Rice"
              className="vc-input"
              required
            />
          </div>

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
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">
              Target Qty *
            </label>
            <input
              type="number"
              min="1"
              value={form.targetQuantity}
              onChange={(e) => setForm({ ...form, targetQuantity: Number(e.target.value) })}
              className="vc-input"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">
              Your Qty *
            </label>
            <input
              type="number"
              min="1"
              value={form.initialQuantity}
              onChange={(e) => setForm({ ...form, initialQuantity: Number(e.target.value) })}
              className="vc-input"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">
              Unit *
            </label>
            <select
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              className="vc-input"
            >
              <option value="kg">kg</option>
              <option value="L">L</option>
              <option value="box">box</option>
              <option value="bag">bag</option>
              <option value="crate">crate</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">
              Min Join Qty
            </label>
            <input
              type="number"
              min="1"
              value={form.minContribution}
              onChange={(e) => setForm({ ...form, minContribution: Number(e.target.value) })}
              className="vc-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">
              Target Price (₹/{form.unit}) *
            </label>
            <input
              type="number"
              min="1"
              value={form.targetPrice}
              onChange={(e) => setForm({ ...form, targetPrice: Number(e.target.value) })}
              className="vc-input"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">
              Deadline *
            </label>
            <input
              type="date"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              className="vc-input"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">
              Delivery Location *
            </label>
            <input
              type="text"
              value={form.deliveryLocation}
              onChange={(e) => setForm({ ...form, deliveryLocation: e.target.value })}
              placeholder="Koramangala, Bengaluru"
              className="vc-input"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-forest-dark mb-1">
            Quality Notes &amp; Description
          </label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Specify grade, packaging preference, or drop-off details..."
            className="vc-input"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Create Group Purchase
          </Button>
        </div>
      </form>
    </Modal>
  );
}
