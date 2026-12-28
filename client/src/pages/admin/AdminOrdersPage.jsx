// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import { CardSkeleton } from '../../components/LoadingSpinner';
import { formatDate, formatINR } from '../../utils/formatters';
import api from '../../services/api';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/admin/orders');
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
      title="Monitor Orders"
      subtitle="Platform-wide order fulfillment and transaction audit"
    >
      {loading ? (
        <CardSkeleton count={3} />
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-cream/80 border-b border-forest/10 text-[11px] uppercase tracking-wider text-ink-muted">
                  <th className="py-3.5 px-4">Order</th>
                  <th className="py-3.5 px-4">Buyer</th>
                  <th className="py-3.5 px-4">Supplier</th>
                  <th className="py-3.5 px-4">Total</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4 text-right">Track</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/10">
                {orders.map((o) => (
                  <tr key={o._id} className="hover:bg-cream/40">
                    <td className="py-3.5 px-4 font-bold text-forest-dark">
                      {o.items?.[0]?.product} ({o.items?.[0]?.quantity} {o.items?.[0]?.unit})
                    </td>
                    <td className="py-3.5 px-4 text-xs text-ink-muted">
                      {o.buyerId?.businessName || o.buyerId?.name}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-ink-muted">
                      {o.supplierId?.businessName || o.supplierId?.name}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-forest">
                      {formatINR(o.totalAmount)}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge tone={o.orderStatus === 'Delivered' ? 'green' : 'soil'}>
                        {o.orderStatus}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-ink-muted">
                      {formatDate(o.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link to={`/orders/${o._id}`}>
                        <Button size="sm" variant="outline">
                          Inspect
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </DashboardLayout>
  );
}
