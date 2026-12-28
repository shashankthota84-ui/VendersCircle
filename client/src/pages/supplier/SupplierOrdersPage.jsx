// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ShoppingBag, Truck } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import OrderTimeline from '../../components/OrderTimeline';
import EmptyState from '../../components/EmptyState';
import { CardSkeleton } from '../../components/LoadingSpinner';
import { ORDER_STATUS_STEPS, formatDate, formatINR } from '../../utils/formatters';
import api from '../../services/api';

export default function SupplierOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/orders');
      setOrders(data.orders || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      await api.patch(`/orders/${orderId}/status`, { status: nextStatus });
      toast.success(`Order updated to "${nextStatus}". Buyer notified in realtime.`);
      loadOrders();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <DashboardLayout
      title="Supplier Orders"
      subtitle="Advance fulfillment milestones in realtime as orders are packed and shipped"
    >
      {loading ? (
        <CardSkeleton count={3} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No active orders yet"
          description="When a buyer group accepts your bid, the order appears here for fulfillment."
        />
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const currentIdx = ORDER_STATUS_STEPS.indexOf(order.orderStatus);
            const nextStatus =
              currentIdx >= 0 && currentIdx < ORDER_STATUS_STEPS.length - 1
                ? ORDER_STATUS_STEPS[currentIdx + 1]
                : null;

            return (
              <Card key={order._id} className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-forest/10">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-lg text-forest-dark">
                        {order.items?.[0]?.product} ({order.items?.[0]?.quantity}{' '}
                        {order.items?.[0]?.unit})
                      </h3>
                      <Badge tone={order.orderStatus === 'Delivered' ? 'green' : 'soil'}>
                        {order.orderStatus}
                      </Badge>
                    </div>
                    <p className="text-xs text-ink-muted mt-1">
                      Buyer: <strong>{order.buyerId?.businessName || order.buyerId?.name}</strong> •
                      Address: {order.deliveryAddress} • Placed {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-lg font-extrabold text-forest">
                        {formatINR(order.totalAmount)}
                      </p>
                      <p className="text-[11px] text-ink-muted">Order #{order._id.slice(-6).toUpperCase()}</p>
                    </div>

                    {nextStatus && (
                      <Button
                        size="sm"
                        loading={updatingId === order._id}
                        onClick={() => handleStatusChange(order._id, nextStatus)}
                      >
                        <Truck className="w-4 h-4" />
                        Mark {nextStatus}
                      </Button>
                    )}
                  </div>
                </div>

                <OrderTimeline
                  currentStatus={order.orderStatus}
                  statusHistory={order.statusHistory || []}
                />
              </Card>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
