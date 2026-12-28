// Part 5 (Shashank) - Supplier Bidding & Scoring Algorithm
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Edit3, Gavel } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import EmptyState from '../../components/EmptyState';
import { CardSkeleton } from '../../components/LoadingSpinner';
import { formatDate, formatINR } from '../../utils/formatters';
import api from '../../services/api';

const STATUS_TONE = {
  pending: 'amber',
  accepted: 'green',
  rejected: 'gray',
  withdrawn: 'red',
};

export default function SupplierBidsPage() {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingBid, setEditingBid] = useState(null);
  const [form, setForm] = useState({ pricePerUnit: '', quantity: '', deliveryDays: '', message: '' });
  const [saving, setSaving] = useState(false);

  const loadBids = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/bids/my');
      setBids(data.bids || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBids();
  }, []);

  const openEdit = (bid) => {
    setEditingBid(bid);
    setForm({
      pricePerUnit: bid.pricePerUnit,
      quantity: bid.quantity,
      deliveryDays: bid.deliveryDays,
      message: bid.message || '',
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/bids/${editingBid._id}`, {
        pricePerUnit: Number(form.pricePerUnit),
        quantity: Number(form.quantity),
        deliveryDays: Number(form.deliveryDays),
        message: form.message,
      });
      toast.success('Bid updated successfully!');
      setEditingBid(null);
      loadBids();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="My Submitted Bids"
      subtitle="Monitor bid status and refine pending quotes to stay competitive"
    >
      {loading ? (
        <CardSkeleton count={3} />
      ) : bids.length === 0 ? (
        <EmptyState
          icon={Gavel}
          title="No bids submitted yet"
          description="Browse Group Opportunities to place your first competitive wholesale bid."
        />
      ) : (
        <div className="space-y-4">
          {bids.map((bid) => {
            const g = bid.groupOrderId || {};
            return (
              <Card key={bid._id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-base text-forest-dark">
                      {g.product || 'Group Purchase'}
                    </h3>
                    <Badge tone={STATUS_TONE[bid.status] || 'gray'} className="capitalize">
                      {bid.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-ink-muted">
                    Offered: <strong className="text-forest-dark">{formatINR(bid.pricePerUnit)}/{g.unit || 'kg'}</strong> •{' '}
                    Max {bid.quantity} {g.unit || 'kg'} • Delivery in {bid.deliveryDays} days •{' '}
                    Submitted {formatDate(bid.createdAt)}
                  </p>
                  {bid.message && (
                    <p className="text-xs text-ink-muted italic">“{bid.message}”</p>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  {bid.status === 'pending' && (
                    <Button size="sm" variant="secondary" onClick={() => openEdit(bid)}>
                      <Edit3 className="w-3.5 h-3.5" />
                      Update Bid
                    </Button>
                  )}
                  {g._id && (
                    <Link to={`/group-orders/${g._id}`}>
                      <Button size="sm" variant="outline">
                        View Circle
                      </Button>
                    </Link>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(editingBid)}
        onClose={() => setEditingBid(null)}
        title="Update Competitive Bid"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-forest-dark mb-1">Price (₹)</label>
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
              <label className="block text-xs font-bold text-forest-dark mb-1">Quantity</label>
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
              <label className="block text-xs font-bold text-forest-dark mb-1">Days</label>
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
            <label className="block text-xs font-bold text-forest-dark mb-1">Message</label>
            <textarea
              rows={3}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="vc-input"
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setEditingBid(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Bid
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
