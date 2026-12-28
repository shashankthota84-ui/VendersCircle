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

export default function AdminGroupOrdersPage() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/admin/group-orders');
        setGroups(data.groupOrders || []);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <DashboardLayout
      title="Monitor Group Purchases"
      subtitle="Oversee all active and completed purchasing circles"
    >
      {loading ? (
        <CardSkeleton count={3} />
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-cream/80 border-b border-forest/10 text-[11px] uppercase tracking-wider text-ink-muted">
                  <th className="py-3.5 px-4">Product</th>
                  <th className="py-3.5 px-4">Organizer</th>
                  <th className="py-3.5 px-4">Progress</th>
                  <th className="py-3.5 px-4">Target Price</th>
                  <th className="py-3.5 px-4">Deadline</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/10">
                {groups.map((g) => (
                  <tr key={g._id} className="hover:bg-cream/40">
                    <td className="py-3.5 px-4 font-bold text-forest-dark">{g.product}</td>
                    <td className="py-3.5 px-4 text-xs text-ink-muted">
                      {g.creatorId?.businessName || g.creatorId?.name}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold">
                      {g.currentQuantity} / {g.targetQuantity} {g.unit}
                    </td>
                    <td className="py-3.5 px-4 font-semibold">
                      {formatINR(g.targetPrice)}/{g.unit}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-ink-muted">
                      {formatDate(g.deadline)}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge tone="green" className="capitalize">
                        {g.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link to={`/group-orders/${g._id}`}>
                        <Button size="sm" variant="outline">
                          View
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
