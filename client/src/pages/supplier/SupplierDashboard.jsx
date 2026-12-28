// Part 5 (Shashank) - Supplier Bidding & Scoring Algorithm
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Clock,
  Gavel,
  IndianRupee,
  MapPin,
  Package,
  ShoppingBag,
  Sprout,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import { DashboardSkeleton } from '../../components/LoadingSpinner';
import SubmitBidModal from '../../components/SubmitBidModal';
import { useAuth } from '../../context/AuthContext';
import { formatINR, getDaysRemaining } from '../../utils/formatters';
import api from '../../services/api';

export default function SupplierDashboard() {
  const { user } = useAuth();
  const [opportunities, setOpportunities] = useState([]);
  const [bids, setBids] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bidTarget, setBidTarget] = useState(null);

  const loadData = async () => {
    try {
      const [gRes, bRes, oRes] = await Promise.all([
        api.get('/group-orders'),
        api.get('/bids/my'),
        api.get('/orders'),
      ]);
      const openGroups = (gRes.data.groupOrders || []).filter((g) =>
        ['open', 'bidding'].includes(g.status)
      );
      setOpportunities(openGroups);
      setBids(bRes.data.bids || []);
      setOrders(oRes.data.orders || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const wonBids = bids.filter((b) => b.status === 'accepted').length;
  const pendingOrders = orders.filter((o) => o.orderStatus !== 'Delivered').length;
  const revenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  const statCards = [
    { label: 'Active Opportunities', value: opportunities.length, icon: Sprout },
    { label: 'Submitted Bids', value: bids.length, icon: Gavel },
    { label: 'Won Bids', value: wonBids, icon: Award },
    { label: 'Pending Orders', value: pendingOrders, icon: ShoppingBag },
    { label: 'Total Revenue', value: formatINR(revenue), icon: IndianRupee },
  ];

  return (
    <DashboardLayout
      title={`Supplier Hub — ${user?.businessName || user?.name}`}
      subtitle="Compete on live group purchasing circles and manage wholesale deliveries."
      actions={
        <>
          <Link to="/supplier/products">
            <Button variant="outline">
              <Package className="w-4 h-4" />
              Manage Products
            </Button>
          </Link>
          <Link to="/supplier/orders">
            <Button>Process Orders</Button>
          </Link>
        </>
      }
    >
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {statCards.map((s) => {
              const Icon = s.icon;
              return (
                <Card key={s.label} hover className="space-y-2">
                  <div className="w-9 h-9 rounded-xl bg-mint text-forest flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <p className="text-xs text-ink-muted font-medium">{s.label}</p>
                  <p className="text-xl font-extrabold text-forest-dark">{s.value}</p>
                </Card>
              );
            })}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-forest-dark">
                  Available Group Opportunities
                </h2>
                <p className="text-xs text-ink-muted">
                  Combined orders from local businesses ready for competitive wholesale quotes.
                </p>
              </div>
              <Link
                to="/supplier/opportunities"
                className="text-xs font-bold text-forest hover:underline"
              >
                View all opportunities
              </Link>
            </div>

            {opportunities.length === 0 ? (
              <EmptyState
                icon={Sprout}
                title="No open opportunities right now"
                description="Check back soon as local businesses pool new wholesale requirements."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {opportunities.map((opp) => (
                  <Card key={opp._id} hover className="flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <Badge tone="green">{opp.category}</Badge>
                        <span className="text-xs font-bold text-soil inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {getDaysRemaining(opp.deadline)}
                        </span>
                      </div>

                      <h3 className="font-bold text-base text-forest-dark line-clamp-1">
                        {opp.product}
                      </h3>

                      <div className="grid grid-cols-2 gap-2 text-xs bg-cream p-3 rounded-xl border border-forest/5">
                        <div>
                          <p className="text-ink-muted">Demand</p>
                          <p className="font-extrabold text-forest-dark">
                            {opp.currentQuantity} / {opp.targetQuantity} {opp.unit}
                          </p>
                        </div>
                        <div>
                          <p className="text-ink-muted">Target Price</p>
                          <p className="font-extrabold text-forest">
                            {formatINR(opp.targetPrice)}/{opp.unit}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-ink-muted">
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-leaf" />
                          {opp.participants?.length || 1} businesses
                        </span>
                        <span className="inline-flex items-center gap-1 truncate max-w-[160px]">
                          <MapPin className="w-3.5 h-3.5 text-soil shrink-0" />
                          {opp.deliveryLocation}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Button className="flex-1" size="sm" onClick={() => setBidTarget(opp)}>
                        <Gavel className="w-4 h-4" />
                        Submit Bid
                      </Button>
                      <Link to={`/group-orders/${opp._id}`}>
                        <Button size="sm" variant="outline">
                          Details
                        </Button>
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <SubmitBidModal
        isOpen={Boolean(bidTarget)}
        onClose={() => setBidTarget(null)}
        groupOrder={bidTarget}
        onSubmitted={() => loadData()}
      />
    </DashboardLayout>
  );
}
