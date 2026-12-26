// Part 5 - Public, Auth & Buyer Marketplace Pages
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  IndianRupee,
  Plus,
  ShoppingBag,
  Sprout,
  Users,
  ArrowRight,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import ProgressBar from '../../components/ProgressBar';
import Badge from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import { DashboardSkeleton } from '../../components/LoadingSpinner';
import CreateGroupModal from '../../components/CreateGroupModal';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatINR, getDaysRemaining } from '../../utils/formatters';

export default function BuyerDashboard() {
  const { user } = useAuth();
  const [groups, setGroups] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);

  const loadData = async () => {
    try {
      const [gRes, oRes] = await Promise.all([
        api.get('/group-orders', { params: { mine: 'true' } }),
        api.get('/orders'),
      ]);
      setGroups(gRes.data.groupOrders || []);
      setOrders(oRes.data.orders || []);
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const activeGroups = groups.filter((g) => ['open', 'bidding'].includes(g.status));
  const pendingOrders = orders.filter((o) => o.orderStatus !== 'Delivered');
  const completedOrders = orders.filter((o) => o.orderStatus === 'Delivered');

  // Estimated wholesale savings (~15% compared to retail buying)
  const totalOrderSpend = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const estimatedSavings = Math.round(totalOrderSpend * 0.16);

  const stats = [
    {
      label: 'Active Group Purchases',
      value: activeGroups.length,
      icon: Users,
      tone: 'bg-mint text-forest',
    },
    {
      label: 'Estimated Bulk Savings',
      value: formatINR(estimatedSavings),
      icon: IndianRupee,
      tone: 'bg-cream-beige text-soil',
    },
    {
      label: 'Pending Orders',
      value: pendingOrders.length,
      icon: ShoppingBag,
      tone: 'bg-mint text-forest',
    },
    {
      label: 'Completed Purchases',
      value: completedOrders.length,
      icon: CheckCircle2,
      tone: 'bg-mint text-forest-dark',
    },
  ];

  return (
    <DashboardLayout
      title={`Welcome, ${user?.businessName || user?.name}`}
      subtitle="Track your active purchasing circles, compare supplier bids, and manage deliveries."
      actions={
        <>
          <Link to="/marketplace">
            <Button variant="outline">Browse Marketplace</Button>
          </Link>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            Create Group Purchase
          </Button>
        </>
      }
    >
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-8">
          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <Card key={s.label} hover className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-ink-muted">{s.label}</p>
                    <p className="text-2xl font-extrabold text-forest-dark mt-1">{s.value}</p>
                  </div>
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${s.tone}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Your Active Group Purchases */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-forest-dark">
                  Your Active Group Purchases
                </h2>
                <p className="text-xs text-ink-muted">
                  Circles you created or joined — open a group to compare live supplier bids.
                </p>
              </div>
              <Link
                to="/group-orders"
                className="text-xs font-bold text-forest hover:underline inline-flex items-center gap-1"
              >
                Explore all circles
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {activeGroups.length === 0 ? (
              <EmptyState
                icon={Sprout}
                title="Your purchasing circle is empty."
                description="Start a bulk group purchase or join an existing neighborhood circle to unlock wholesale supplier bids."
                actionLabel="Create Group Purchase"
                onAction={() => setCreateOpen(true)}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {activeGroups.map((group) => {
                  const pct = Math.min(
                    100,
                    Math.round((group.currentQuantity / group.targetQuantity) * 100)
                  );
                  return (
                    <Card key={group._id} hover className="space-y-4 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Badge tone="green">{group.category}</Badge>
                            <h3 className="font-bold text-base text-forest-dark mt-2">
                              {group.product}
                            </h3>
                          </div>
                          <span className="text-xs font-extrabold text-forest bg-mint px-2.5 py-1 rounded-lg">
                            {pct}% filled
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs text-ink-muted">
                          <div>
                            Target:{' '}
                            <span className="font-bold text-ink">
                              {group.targetQuantity} {group.unit}
                            </span>
                          </div>
                          <div>
                            Current:{' '}
                            <span className="font-bold text-forest">
                              {group.currentQuantity} {group.unit}
                            </span>
                          </div>
                        </div>

                        <ProgressBar
                          value={group.currentQuantity}
                          max={group.targetQuantity}
                        />

                        <div className="flex items-center justify-between text-xs text-ink-muted">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-soil" />
                            Deadline: {getDaysRemaining(group.deadline)}
                          </span>
                          <span className="font-semibold text-forest-dark">
                            {group.bidCount || 0} supplier bids
                          </span>
                        </div>
                      </div>

                      <Link to={`/group-orders/${group._id}`} className="block pt-1">
                        <Button className="w-full" size="sm">
                          View Group
                        </Button>
                      </Link>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent Orders Snapshot */}
          {orders.length > 0 && (
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-extrabold text-forest-dark">Recent Orders</h2>
                <Link to="/orders" className="text-xs font-bold text-forest hover:underline">
                  View all orders
                </Link>
              </div>
              <div className="divide-y divide-forest/10">
                {orders.slice(0, 4).map((order) => (
                  <div
                    key={order._id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-bold text-forest-dark">
                        {order.items?.[0]?.product} ({order.items?.[0]?.quantity}{' '}
                        {order.items?.[0]?.unit})
                      </p>
                      <p className="text-xs text-ink-muted">
                        Supplier: {order.supplierId?.businessName || order.supplierId?.name} •{' '}
                        {formatINR(order.totalAmount)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge tone={order.orderStatus === 'Delivered' ? 'green' : 'soil'}>
                        {order.orderStatus}
                      </Badge>
                      <Link to={`/orders/${order._id}`}>
                        <Button size="sm" variant="outline">
                          Track
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      <CreateGroupModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => loadData()}
      />
    </DashboardLayout>
  );
}
