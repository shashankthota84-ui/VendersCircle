// Part 4 (Abhiram) - Group Order Management
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { CheckCircle2, Sprout } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';
import api from '../services/api';
import { PRODUCT_CATEGORIES } from '../utils/formatters';

const DEFAULT_DEADLINE = () =>
  new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

export default function CreateGroupModal({ isOpen, onClose, initialProduct = null, onCreated }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    product: '',
    category: 'Grains & Pulses',
    targetQuantity: 500,
    initialQuantity: 100,
    unit: 'kg',
    targetPrice: 45,
    deadline: DEFAULT_DEADLINE(),
    deliveryLocation: 'Indiranagar, Bengaluru',
    description: '',
    minContribution: 25,
    image: '',
  });
  const [loading, setLoading] = useState(false);
  const [createdGroup, setCreatedGroup] = useState(null);

  const setField = (key, isNum = false) => (e) =>
    setForm((f) => ({ ...f, [key]: isNum ? Number(e.target.value) : e.target.value }));

  useEffect(() => {
    if (!initialProduct) return;
    const moq = initialProduct.minOrderQuantity || 25;
    setForm((prev) => ({
      ...prev,
      product: initialProduct.name || prev.product,
      category: initialProduct.category || prev.category,
      unit: initialProduct.unit || prev.unit,
      targetPrice: Math.max(1, Math.round((initialProduct.price || 50) * 0.9)),
      minContribution: moq,
      targetQuantity: Math.max(200, moq * 6),
      image: initialProduct.image || '',
    }));
  }, [initialProduct]);

  const handleClose = () => {
    setCreatedGroup(null);
    onClose?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.product || !form.targetQuantity || !form.targetPrice || !form.deliveryLocation) {
      return toast.error('Please fill in all required fields.');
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
          <div className="w-16 h-16 rounded-3xl bg-mint text-forest flex items-center justify-center mx-auto">
            <Sprout className="w-8 h-8" />
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-forest bg-mint px-3 py-1 rounded-full">
            <CheckCircle2 className="w-4 h-4" />
            Live on Marketplace
          </div>
          <h3 className="text-2xl font-extrabold text-forest-dark">Group Purchase Created!</h3>
          <p className="text-sm text-ink-muted">
            Your purchasing circle for <b>{createdGroup.product}</b> is now open for businesses to join.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Button variant="outline" onClick={handleClose}>Stay Here</Button>
            <Button onClick={() => { const id = createdGroup._id; handleClose(); navigate(`/group-orders/${id}`); }}>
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
            <label className="block text-xs font-bold text-forest-dark mb-1">Product Name *</label>
            <input type="text" value={form.product} onChange={setField('product')} placeholder="e.g., Aged Sona Masoori Rice" className="vc-input" required />
          </div>
          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">Category *</label>
            <select value={form.category} onChange={setField('category')} className="vc-input">
              {PRODUCT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">Target Qty *</label>
            <input type="number" min="1" value={form.targetQuantity} onChange={setField('targetQuantity', true)} className="vc-input" required />
          </div>
          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">Your Qty *</label>
            <input type="number" min="1" value={form.initialQuantity} onChange={setField('initialQuantity', true)} className="vc-input" required />
          </div>
          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">Unit *</label>
            <select value={form.unit} onChange={setField('unit')} className="vc-input">
              {['kg', 'L', 'box', 'bag', 'crate'].map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">Min Join Qty</label>
            <input type="number" min="1" value={form.minContribution} onChange={setField('minContribution', true)} className="vc-input" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">Target Price (₹/{form.unit}) *</label>
            <input type="number" min="1" value={form.targetPrice} onChange={setField('targetPrice', true)} className="vc-input" required />
          </div>
          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">Deadline *</label>
            <input type="date" value={form.deadline} onChange={setField('deadline')} className="vc-input" required />
          </div>
          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">Delivery Location *</label>
            <input type="text" value={form.deliveryLocation} onChange={setField('deliveryLocation')} placeholder="Koramangala, Bengaluru" className="vc-input" required />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-forest-dark mb-1">Quality Notes &amp; Description</label>
          <textarea rows={3} value={form.description} onChange={setField('description')} placeholder="Specify grade, packaging preference, or drop-off details..." className="vc-input" />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={handleClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Create Group Purchase</Button>
        </div>
      </form>
    </Modal>
  );
}
