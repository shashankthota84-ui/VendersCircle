// Part 5 - Public, Auth & Buyer Marketplace Pages
import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Gavel,
  MapPin,
  MessageSquare,
  Share2,
  ShieldCheck,
  Sprout,
  Star,
  Users,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import ProgressBar from '../components/ProgressBar';
import Avatar from '../components/Avatar';
import Modal from '../components/Modal';
import BidCard from '../components/BidCard';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { formatDate, formatINR, getDaysRemaining } from '../utils/formatters';
import api from '../services/api';

export default function GroupOrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { socket } = useSocket();
  const bidsRef = useRef(null);

  const [group, setGroup] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);

  // Join Modal
  const [joinOpen, setJoinOpen] = useState(false);
  const [joinQty, setJoinQty] = useState(50);
  const [joining, setJoining] = useState(false);

  // Accept Bid Modal
  const [selectedBid, setSelectedBid] = useState(null);
  const [accepting, setAccepting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);

  // Supplier Submit Bid Modal (if a supplier views this page)
  const [bidOpen, setBidOpen] = useState(false);
  const [bidForm, setBidForm] = useState({
    pricePerUnit: '',
    quantity: '',
    deliveryDays: 2,
    message: '',
  });
  const [submittingBid, setSubmittingBid] = useState(false);

  const fetchDetail = async () => {
    try {
      const { data } = await api.get(`/group-orders/${id}`);
      setGroup(data.groupOrder);
      setBids(data.bids || []);
      setJoinQty(data.groupOrder?.minContribution || 50);
      setBidForm((prev) => ({
        ...prev,
        pricePerUnit: prev.pricePerUnit || Math.max(1, (data.groupOrder?.targetPrice || 45) - 1),
        quantity: prev.quantity || data.groupOrder?.targetQuantity || 500,
      }));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  useEffect(() => {
    if (!socket || !id) return;
    socket.emit('join:group', id);

    const onGroupUpdated = (updated) => {
      if (updated?._id === id) {
        fetchDetail();
      }
    };
    const onNewBid = ({ groupOrderId }) => {
      if (groupOrderId === id) {
        fetchDetail();
      }
    };
    const onBidAccepted = ({ groupOrderId }) => {
      if (groupOrderId === id) {
        fetchDetail();
      }
    };

    socket.on('group:updated', onGroupUpdated);
    socket.on('bid:new', onNewBid);
    socket.on('bid:accepted', onBidAccepted);

    return () => {
      socket.emit('leave:group', id);
      socket.off('group:updated', onGroupUpdated);
      socket.off('bid:new', onNewBid);
      socket.off('bid:accepted', onBidAccepted);
    };
  }, [socket, id]);

  const handleJoinGroup = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setJoining(true);
    try {
      const { data } = await api.post(`/group-orders/${id}/join`, {
        quantity: Number(joinQty),
      });
      toast.success(data.message);
      setJoinOpen(false);
      fetchDetail();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setJoining(false);
    }
  };

  const handleConfirmSupplier = async () => {
    if (!selectedBid) return;
    setAccepting(true);
    try {
      const { data } = await api.post(`/bids/${selectedBid._id}/accept`, {
        deliveryAddress: group.deliveryLocation,
      });
      setSelectedBid(null);
      setCreatedOrder(data.order);
      fetchDetail();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAccepting(false);
    }
  };

  const handleSubmitBid = async (e) => {
    e.preventDefault();
    setSubmittingBid(true);
    try {
      await api.post('/bids', {
        groupOrderId: id,
        ...bidForm,
      });
      toast.success('Competitive bid submitted!');
      setBidOpen(false);
      fetchDetail();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingBid(false);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Group purchase link copied! Share with nearby businesses.');
    } catch {
      toast.info('Copy this URL from your address bar to invite businesses.');
    }
  };

  const handleContactOrganizer = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    const organizerId = group?.creatorId?._id;
    if (!organizerId) return;
    const base = user?.role === 'supplier' ? '/supplier/messages' : '/messages';
    navigate(`${base}?peer=${organizerId}&group=${group._id}`);
  };

  const pageBody = loading ? (
    <LoadingSpinner label="Loading purchasing circle & live supplier bids..." />
  ) : !group ? (
    <EmptyState
      title="Group purchase not found"
      description="This group purchase may have been removed."
      actionLabel="Back to Marketplace"
      onAction={() => navigate('/marketplace')}
    />
  ) : (
    <div className="space-y-6">
      {/* Main Header Card */}
      <Card padding="p-0" className="overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-4 relative min-h-[240px] bg-mint/40">
            <img
              src={group.image}
              alt={group.product}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 flex gap-2">
              <Badge tone="forest" className="capitalize">
                {group.status === 'bidding' ? 'Bids Open' : group.status}
              </Badge>
              <Badge tone="green">{group.category}</Badge>
            </div>
          </div>

          <div className="lg:col-span-8 p-6 sm:p-7 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-dark">
                    {group.product}
                  </h1>
                  <p className="text-xs text-ink-muted mt-1 flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-soil" />
                      {group.deliveryLocation}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-leaf" />
                      Deadline: {formatDate(group.deadline)} ({getDaysRemaining(group.deadline)})
                    </span>
                  </p>
                </div>

                <div className="bg-mint/60 border border-leaf/20 rounded-2xl px-4 py-2.5 text-right shrink-0">
                  <p className="text-[11px] font-semibold text-ink-muted">Target Price</p>
                  <p className="text-xl font-extrabold text-forest-dark">
                    {formatINR(group.targetPrice)}
                    <span className="text-xs font-medium text-ink-muted">/{group.unit}</span>
                  </p>
                </div>
              </div>

              {group.description && (
                <p className="text-sm text-ink-muted leading-relaxed">{group.description}</p>
              )}

              {/* Quantity stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div className="rounded-xl bg-cream p-3 border border-forest/5">
                  <p className="text-[11px] text-ink-muted">Target Quantity</p>
                  <p className="text-base font-extrabold text-forest-dark">
                    {group.targetQuantity} {group.unit}
                  </p>
                </div>
                <div className="rounded-xl bg-mint/45 p-3 border border-leaf/15">
                  <p className="text-[11px] text-ink-muted">Current Pooled</p>
                  <p className="text-base font-extrabold text-forest">
                    {group.currentQuantity} {group.unit}
                  </p>
                </div>
                <div className="rounded-xl bg-cream p-3 border border-forest/5">
                  <p className="text-[11px] text-ink-muted">Remaining Needed</p>
                  <p className="text-base font-extrabold text-soil">
                    {Math.max(0, group.targetQuantity - group.currentQuantity)} {group.unit}
                  </p>
                </div>
                <div className="rounded-xl bg-cream p-3 border border-forest/5">
                  <p className="text-[11px] text-ink-muted">Participating</p>
                  <p className="text-base font-extrabold text-forest-dark">
                    {group.participants?.length || 1} businesses
                  </p>
                </div>
              </div>

              {/* Animated Progress */}
              <div className="pt-1">
                <div className="flex items-center justify-between text-xs font-bold text-forest-dark mb-1.5">
                  <span>
                    {group.currentQuantity} / {group.targetQuantity} {group.unit}
                  </span>
                  <span>
                    {Math.min(
                      100,
                      Math.round((group.currentQuantity / group.targetQuantity) * 100)
                    )}
                    % fulfilled
                  </span>
                </div>
                <ProgressBar
                  value={group.currentQuantity}
                  max={group.targetQuantity}
                  height="h-3.5"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-forest/10">
              {['open', 'bidding'].includes(group.status) &&
                (!isAuthenticated || user?.role === 'buyer') && (
                  <Button onClick={() => (isAuthenticated ? setJoinOpen(true) : navigate('/login'))}>
                    <Users className="w-4 h-4" />
                    Join Group
                  </Button>
                )}

              {['open', 'bidding'].includes(group.status) && user?.role === 'supplier' && (
                <Button onClick={() => setBidOpen(true)}>
                  <Gavel className="w-4 h-4" />
                  Submit Bid
                </Button>
              )}

              <Button
                variant="secondary"
                onClick={() => bidsRef.current?.scrollIntoView({ behavior: 'smooth' })}
              >
                <Gavel className="w-4 h-4" />
                View Bids ({bids.length})
              </Button>

              <Button variant="outline" onClick={handleShare}>
                <Share2 className="w-4 h-4" />
                Share Group
              </Button>

              {group.creatorId?._id !== user?._id && (
                <Button variant="ghost" onClick={handleContactOrganizer}>
                  <MessageSquare className="w-4 h-4" />
                  Contact Organizer
                </Button>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Participating Businesses */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-extrabold text-forest-dark">
              Participating Businesses ({group.participants?.length || 0})
            </h2>
            <p className="text-xs text-ink-muted">
              Organized by {group.creatorId?.businessName || group.creatorId?.name}
            </p>
          </div>
          <Badge tone="green" icon={Sprout}>
            Combined Power: {group.currentQuantity} {group.unit}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(group.participants || []).map((p, idx) => {
            const name = p.businessName || p.userId?.businessName || p.userId?.name || 'Business';
            const type = p.userId?.businessType || 'Member Business';
            return (
              <div
                key={`${p.userId?._id || idx}`}
                className="flex items-center gap-3 p-3 rounded-2xl bg-cream border border-forest/10"
              >
                <Avatar name={name} size="md" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-forest-dark truncate">{name}</p>
                  <p className="text-[11px] text-ink-muted truncate">{type}</p>
                  <p className="text-xs font-extrabold text-forest mt-0.5">
                    +{p.quantity} {group.unit}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Supplier Bid Comparison */}
      <div ref={bidsRef}>
        <Card>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold text-forest-dark">
                  Supplier Bid Comparison
                </h2>
                <Badge tone="soil">Weighted Score Algorithm</Badge>
              </div>
              <p className="text-xs text-ink-muted mt-0.5">
                Ranked using Price (40%), Delivery (20%), Rating (20%), Reliability (10%), Distance (10%).
              </p>
            </div>
            {group.status === 'awarded' && (
              <Badge tone="forest" icon={CheckCircle2}>
                Supplier Selected
              </Badge>
            )}
          </div>

          {bids.length === 0 ? (
            <EmptyState
              icon={Gavel}
              title="No suppliers have bid yet."
              description="Suppliers on VendorCircle can see this group opportunity and submit competitive offers."
            />
          ) : (
            <>
              {/* Desktop Comparison Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-forest/10 text-[11px] uppercase tracking-wider text-ink-muted">
                      <th className="py-3 px-3">Supplier</th>
                      <th className="py-3 px-3">Price</th>
                      <th className="py-3 px-3">Delivery</th>
                      <th className="py-3 px-3">Rating</th>
                      <th className="py-3 px-3">Reliability</th>
                      <th className="py-3 px-3">Distance</th>
                      <th className="py-3 px-3">Score</th>
                      <th className="py-3 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-forest/10 text-sm">
                    {bids.map((bid) => {
                      const sup = bid.supplierId || {};
                      const isCreator =
                        user &&
                        (group.creatorId?._id === user._id || user.role === 'admin');
                      const isAwarded = ['awarded', 'completed'].includes(group.status);

                      return (
                        <tr
                          key={bid._id}
                          className={`transition ${
                            bid.isBestOverall
                              ? 'bg-mint/35'
                              : bid.status === 'accepted'
                              ? 'bg-mint/50'
                              : 'hover:bg-cream/60'
                          }`}
                        >
                          <td className="py-4 px-3">
                            <div className="flex items-center gap-2.5">
                              <Avatar name={sup.businessName || sup.name} size="sm" />
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold text-forest-dark">
                                    {sup.businessName || sup.name}
                                  </span>
                                  {sup.isVerified && (
                                    <ShieldCheck className="w-4 h-4 text-forest" />
                                  )}
                                </div>
                                {bid.isBestOverall && bid.status !== 'rejected' && (
                                  <Badge tone="forest" icon={Award} className="mt-1">
                                    Best Overall
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-3 font-extrabold text-forest-dark">
                            {formatINR(bid.pricePerUnit)}/{group.unit}
                          </td>
                          <td className="py-4 px-3 text-ink-muted">
                            {bid.deliveryDays} {bid.deliveryDays === 1 ? 'day' : 'days'}
                          </td>
                          <td className="py-4 px-3">
                            <span className="inline-flex items-center gap-1 font-semibold">
                              {sup.rating || 4.5}
                              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            </span>
                          </td>
                          <td className="py-4 px-3 font-semibold text-forest">
                            {sup.reliabilityScore || 94}%
                          </td>
                          <td className="py-4 px-3 text-ink-muted">
                            {sup.distanceKm || 15} km
                          </td>
                          <td className="py-4 px-3">
                            <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-forest text-white text-xs font-extrabold">
                              {bid.score}/100
                            </span>
                          </td>
                          <td className="py-4 px-3 text-right">
                            {bid.status === 'accepted' ? (
                              <Badge tone="green">Selected</Badge>
                            ) : bid.status === 'rejected' ? (
                              <Badge tone="gray">Not Selected</Badge>
                            ) : isCreator && !isAwarded ? (
                              <Button size="sm" onClick={() => setSelectedBid(bid)}>
                                Select
                              </Button>
                            ) : (
                              <Badge tone="green">Pending</Badge>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile & Tablet Bid Cards */}
              <div className="lg:hidden space-y-3">
                {bids.map((bid) => (
                  <BidCard
                    key={bid._id}
                    bid={bid}
                    unit={group.unit}
                    canSelect={
                      Boolean(user) &&
                      (group.creatorId?._id === user._id || user.role === 'admin')
                    }
                    isAwarded={['awarded', 'completed'].includes(group.status)}
                    onSelect={(b) => setSelectedBid(b)}
                  />
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      {/* Join Group Modal */}
      <Modal
        isOpen={joinOpen}
        onClose={() => setJoinOpen(false)}
        title="Join Group Purchase"
        subtitle={`Add your business quantity to ${group.product}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleJoinGroup} className="space-y-4">
          <div className="rounded-2xl bg-mint/40 p-4 text-xs text-forest-dark space-y-1">
            <p>
              <span className="font-bold">Target Price:</span> {formatINR(group.targetPrice)}/
              {group.unit}
            </p>
            <p>
              <span className="font-bold">Minimum Contribution:</span> {group.minContribution}{' '}
              {group.unit}
            </p>
          </div>
          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">
              Your Quantity ({group.unit})
            </label>
            <input
              type="number"
              min={group.minContribution || 1}
              value={joinQty}
              onChange={(e) => setJoinQty(e.target.value)}
              className="vc-input"
              required
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setJoinOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={joining}>
              Confirm Contribution
            </Button>
          </div>
        </form>
      </Modal>

      {/* Select Supplier Confirmation Modal */}
      <Modal
        isOpen={Boolean(selectedBid)}
        onClose={() => setSelectedBid(null)}
        title="Select this supplier?"
        maxWidth="max-w-md"
      >
        {selectedBid && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-cream border border-forest/10 p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-muted">Supplier</span>
                <span className="font-bold text-forest-dark">
                  {selectedBid.supplierId?.businessName || selectedBid.supplierId?.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Price</span>
                <span className="font-bold text-forest-dark">
                  {formatINR(selectedBid.pricePerUnit)}/{group.unit}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Quantity</span>
                <span className="font-bold text-forest-dark">
                  {Math.max(group.currentQuantity, group.targetQuantity)} {group.unit}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Delivery</span>
                <span className="font-bold text-forest-dark">
                  {selectedBid.deliveryDays} {selectedBid.deliveryDays === 1 ? 'day' : 'days'}
                </span>
              </div>
              <div className="pt-2 border-t border-forest/10 flex justify-between text-base">
                <span className="font-bold text-forest-dark">Estimated Total</span>
                <span className="font-extrabold text-forest">
                  {formatINR(
                    Math.min(
                      selectedBid.quantity,
                      Math.max(group.currentQuantity, group.targetQuantity)
                    ) * selectedBid.pricePerUnit
                  )}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setSelectedBid(null)}>
                Cancel
              </Button>
              <Button loading={accepting} onClick={handleConfirmSupplier}>
                Confirm Supplier
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Supplier Selected Success Modal */}
      <Modal
        isOpen={Boolean(createdOrder)}
        onClose={() => setCreatedOrder(null)}
        maxWidth="max-w-md"
      >
        <div className="text-center py-4 space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-mint text-forest flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h3 className="text-2xl font-extrabold text-forest-dark">
            Supplier Selected Successfully
          </h3>
          <p className="text-sm text-ink-muted">
            Your group purchase order has been created and the supplier has been notified in realtime.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Button variant="outline" onClick={() => setCreatedOrder(null)}>
              Close
            </Button>
            {createdOrder && (
              <Link to={`/orders/${createdOrder._id}`}>
                <Button>Track Order</Button>
              </Link>
            )}
          </div>
        </div>
      </Modal>

      {/* Supplier Submit Bid Modal */}
      <Modal
        isOpen={bidOpen}
        onClose={() => setBidOpen(false)}
        title="Submit Competitive Bid"
        subtitle={`Group requirement: ${group.currentQuantity} / ${group.targetQuantity} ${group.unit} of ${group.product}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmitBid} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-forest-dark mb-1">
                Price per {group.unit} (₹) *
              </label>
              <input
                type="number"
                min="1"
                value={bidForm.pricePerUnit}
                onChange={(e) => setBidForm({ ...bidForm, pricePerUnit: e.target.value })}
                className="vc-input"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-forest-dark mb-1">
                Available Qty ({group.unit}) *
              </label>
              <input
                type="number"
                min="1"
                value={bidForm.quantity}
                onChange={(e) => setBidForm({ ...bidForm, quantity: e.target.value })}
                className="vc-input"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">
              Delivery Days *
            </label>
            <input
              type="number"
              min="1"
              value={bidForm.deliveryDays}
              onChange={(e) => setBidForm({ ...bidForm, deliveryDays: e.target.value })}
              className="vc-input"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">
              Message to Buyers
            </label>
            <textarea
              rows={3}
              value={bidForm.message}
              onChange={(e) => setBidForm({ ...bidForm, message: e.target.value })}
              placeholder="Mention crop quality, packaging, or delivery assurance..."
              className="vc-input"
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setBidOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submittingBid}>
              Submit Competitive Bid
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );

  if (isAuthenticated) {
    return (
      <DashboardLayout title="Group Purchase Circle">
        {pageBody}
      </DashboardLayout>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">{pageBody}</div>
    </div>
  );
}
