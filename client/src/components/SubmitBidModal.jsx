// Part 5 (Shashank) - Supplier Bidding & Scoring Algorithm
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import Modal from './Modal';
import Button from './Button';
import api from '../services/api';
import { formatINR } from '../utils/formatters';

export default function SubmitBidModal({ isOpen, onClose, groupOrder, onSubmitted }) {
  const [form, setForm] = useState({
    pricePerUnit: '',
    quantity: '',
    deliveryDays: 2,
    message: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (groupOrder) {
      setForm({
        pricePerUnit: Math.max(1, (groupOrder.targetPrice || 45) - 1),
        quantity: groupOrder.targetQuantity || 500,
        deliveryDays: 2,
        message: '',
        notes: '',
      });
    }
  }, [groupOrder]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!groupOrder) return;
    setLoading(true);
    try {
      await api.post('/bids', {
        groupOrderId: groupOrder._id,
        pricePerUnit: Number(form.pricePerUnit),
        quantity: Number(form.quantity),
        deliveryDays: Number(form.deliveryDays),
        message: form.message,
        notes: form.notes,
      });
      toast.success('Competitive bid submitted! Buyer has been notified.');
      onSubmitted?.();
      onClose?.();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Submit Competitive Bid"
      subtitle={
        groupOrder
          ? `${groupOrder.product} • Target ${formatINR(groupOrder.targetPrice)}/${groupOrder.unit}`
          : ''
      }
      maxWidth="max-w-lg"
    >
      {groupOrder && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-2xl bg-mint/40 border border-leaf/15 p-3.5 text-xs text-forest-dark flex justify-between">
            <span>
              Pooled: <strong>{groupOrder.currentQuantity} {groupOrder.unit}</strong> /{' '}
              {groupOrder.targetQuantity} {groupOrder.unit}
            </span>
            <span>
              <strong>{groupOrder.participants?.length || 1}</strong> businesses
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-forest-dark mb-1">
                Price / {groupOrder.unit} (₹) *
              </label>
              <input
                type="number"
                min="1"
                value={form.pricePerUnit}
                onChange={(e) => setForm({ ...form, pricePerUnit: e.target.value })}
                className="vc-input"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-forest-dark mb-1">
                Available Qty ({groupOrder.unit}) *
              </label>
              <input
                type="number"
                min="1"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                className="vc-input"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-forest-dark mb-1">
                Delivery Days *
              </label>
              <input
                type="number"
                min="1"
                value={form.deliveryDays}
                onChange={(e) => setForm({ ...form, deliveryDays: e.target.value })}
                className="vc-input"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">
              Message to Buyer Group
            </label>
            <textarea
              rows={3}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Highlight harvest freshness, quality grading, or free unloading..."
              className="vc-input"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">
              Optional Notes
            </label>
            <input
              type="text"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="e.g., GST invoice included, 25kg moisture-sealed sacks"
              className="vc-input"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              Submit Competitive Bid
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
