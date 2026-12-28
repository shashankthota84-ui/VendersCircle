// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Star, Truck } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import { CardSkeleton } from '../components/LoadingSpinner';
import api from '../services/api';
import { formatDate, formatINR } from '../utils/formatters';

export default function OrdersPage() {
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
