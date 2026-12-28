// Part 4 (Abhiram) - Group Order Management
import DashboardLayout from '../layouts/DashboardLayout';
import { Link, useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import OrderTimeline from '../components/OrderTimeline';
import { useEffect, useState } from 'react';
import { ShoppingBag, Star, Truck, ArrowLeft, MapPin, MessageSquare, ShieldCheck } from 'lucide-react';
import { Card, Badge, Button, EmptyState, CardSkeleton, Modal, LoadingSpinner } from '../components/UI';
import { formatDate, formatINR } from '../utils/formatters';
import { toast } from 'sonner';
import { useSocket } from '../context/SocketContext';

function OrdersList() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/orders');
        setOrders(data.orders || []);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <DashboardLayout
      title="My Orders"
      subtitle="Track live fulfillment stages and review completed supplier deliveries."
    >
      {loading ? (
        <CardSkeleton count={3} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No orders yet"
          description="Select a winning supplier bid in a group purchase to create your first bulk order."
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order._id} hover className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-base text-forest-dark">
                    {order.items?.[0]?.product} — {order.items?.[0]?.quantity}{' '}
                    {order.items?.[0]?.unit}
                  </h3>
                  <Badge tone={order.orderStatus === 'Delivered' ? 'green' : 'soil'}>
                    {order.orderStatus}
                  </Badge>
                </div>
                <p className="text-xs text-ink-muted">
                  Supplier:{' '}
                  <span className="font-semibold text-ink">
                    {order.supplierId?.businessName || order.supplierId?.name}
                  </span>{' '}
                  • Placed on {formatDate(order.createdAt)} • {order.deliveryAddress}
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="text-left sm:text-right">
                  <p className="text-lg font-extrabold text-forest-dark">
                    {formatINR(order.totalAmount)}
                  </p>
                  <p className="text-[11px] text-leaf font-semibold uppercase">
                    {order.paymentStatus}
                  </p>
                </div>
                <Link to={`/orders/${order._id}`}>
                  <Button size="sm">
                    <Truck className="w-4 h-4" />
                    {order.orderStatus === 'Delivered' && !order.hasReviewed
                      ? 'Track & Review'
                      : 'Track Order'}
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { socket } = useSocket();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchOrder = async () => {
    try {
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data.order);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  useEffect(() => {
    if (!socket) return;
    const onStatusUpdated = (updated) => {
      if (updated?._id === id) {
        setOrder(updated);
      }
    };
    socket.on('order:statusUpdated', onStatusUpdated);
    return () => socket.off('order:statusUpdated', onStatusUpdated);
  }, [socket, id]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error('Please write a brief review.');
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        orderId: order._id,
        supplierId: order.supplierId?._id,
        rating,
        comment,
      });
      toast.success('Review submitted! Thank you for strengthening VendorCircle.');
      setReviewOpen(false);
      fetchOrder();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <DashboardLayout
      title="Order Tracking"
      subtitle="Realtime delivery milestones from confirmation to doorstep"
      actions={
        <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading live order status..." />
      ) : !order ? (
        <Card>Order not found.</Card>
      ) : (
        <div className="space-y-6">
          <Card>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-forest/10">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-extrabold text-forest-dark">
                    {order.items?.[0]?.product}
                  </h2>
                  <Badge tone="green">{order.orderStatus}</Badge>
                </div>
                <p className="text-xs text-ink-muted mt-1 flex items-center gap-2">
                  <span>Order #{order._id.slice(-6).toUpperCase()}</span>
                  <span>•</span>
                  <span>Placed {formatDate(order.createdAt)}</span>
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-2xl font-extrabold text-forest">
                  {formatINR(order.totalAmount)}
                </p>
                <p className="text-xs text-ink-muted">
                  {order.items?.[0]?.quantity} {order.items?.[0]?.unit} @{' '}
                  {formatINR(order.items?.[0]?.pricePerUnit)}/{order.items?.[0]?.unit}
                </p>
              </div>
            </div>

            <div className="py-6">
              <OrderTimeline
                currentStatus={order.orderStatus}
                statusHistory={order.statusHistory || []}
              />
            </div>

            <div className="pt-4 border-t border-forest/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 text-xs text-ink-muted">
                <p className="font-bold text-forest-dark flex items-center gap-1.5">
                  Supplier: {order.supplierId?.businessName || order.supplierId?.name}
                  {order.supplierId?.isVerified && (
                    <ShieldCheck className="w-4 h-4 text-forest" />
                  )}
                </p>
                <p className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-soil" />
                  Delivery Address: {order.deliveryAddress}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/messages?peer=${order.supplierId?._id}`)}
                >
                  <MessageSquare className="w-4 h-4" />
                  Message Supplier
                </Button>

                {order.orderStatus === 'Delivered' && !order.hasReviewed && (
                  <Button size="sm" onClick={() => setReviewOpen(true)}>
                    <Star className="w-4 h-4" />
                    Review Supplier
                  </Button>
                )}

                {order.hasReviewed && <Badge tone="green">Reviewed</Badge>}
              </div>
            </div>
          </Card>
        </div>
      )}

      <Modal
        isOpen={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title="Review Supplier"
        subtitle={`Share your experience with ${order?.supplierId?.businessName || 'this supplier'}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-forest-dark mb-2">
              Rating
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setRating(num)}
                  className="p-1.5 rounded-lg hover:bg-mint transition"
                >
                  <Star
                    className={`w-7 h-7 ${
                      num <= rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-forest-dark mb-1">
              Review Comment
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Comment on freshness, packaging, pricing, and delivery punctuality..."
              className="vc-input"
              required
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setReviewOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submittingReview}>
              Submit Review
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}

export default function OrdersPage() {
  const { id } = useParams();
  return id ? <OrderDetail /> : <OrdersList />;
}
