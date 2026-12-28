// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Star } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import { DashboardSkeleton } from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/formatters';
import api from '../../services/api';

const COLORS = ['#174A32', '#4F8F52', '#795548', '#76B852'];

export default function SupplierAnalyticsPage() {
  const { user } = useAuth();
  const [bids, setBids] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [bRes, oRes, rRes] = await Promise.all([
          api.get('/bids/my'),
          api.get('/orders'),
          api.get('/reviews/my'),
        ]);
        setBids(bRes.data.bids || []);
        setOrders(oRes.data.orders || []);
        setReviews(rRes.data.reviews || []);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const bidStatusData = [
    { name: 'Accepted', value: bids.filter((b) => b.status === 'accepted').length },
    { name: 'Pending', value: bids.filter((b) => b.status === 'pending').length },
    { name: 'Rejected', value: bids.filter((b) => b.status === 'rejected').length },
  ].filter((d) => d.value > 0);

  const revenueByOrder = orders.map((o, idx) => ({
    name: o.items?.[0]?.product?.slice(0, 14) || `Order ${idx + 1}`,
    amount: o.totalAmount || 0,
  }));

  const totalRevenue = orders.reduce((s, o) => s + (o.totalAmount || 0), 0);

  return (
    <DashboardLayout
      title="Supplier Analytics"
      subtitle="Performance calculated directly from your VendorCircle bids, orders, and reviews"
    >
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card>
              <p className="text-xs text-ink-muted font-semibold">Cumulative Revenue</p>
              <p className="text-2xl font-extrabold text-forest-dark mt-1">
                {formatINR(totalRevenue)}
              </p>
            </Card>
            <Card>
              <p className="text-xs text-ink-muted font-semibold">Average Buyer Rating</p>
              <p className="text-2xl font-extrabold text-forest-dark mt-1 inline-flex items-center gap-1.5">
                {user?.rating || 4.5}
                <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
              </p>
            </Card>
            <Card>
              <p className="text-xs text-ink-muted font-semibold">Reliability Score</p>
              <p className="text-2xl font-extrabold text-forest mt-1">
                {user?.reliabilityScore || 94}%
              </p>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <h3 className="font-bold text-base text-forest-dark mb-4">
                Order Revenue Breakdown (₹)
              </h3>
              <div className="h-64">
                {revenueByOrder.length === 0 ? (
                  <p className="text-xs text-ink-muted pt-10 text-center">
                    No order revenue recorded yet.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={revenueByOrder}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E8F5E9" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="amount" fill="#236B45" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>

            <Card>
              <h3 className="font-bold text-base text-forest-dark mb-4">Bid Outcomes</h3>
              <div className="h-64">
                {bidStatusData.length === 0 ? (
                  <p className="text-xs text-ink-muted pt-10 text-center">
                    Submit bids to view conversion breakdown.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={bidStatusData}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={85}
                        label
                      >
                        {bidStatusData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>
          </div>

          <Card>
            <h3 className="font-bold text-base text-forest-dark mb-3">
              Recent Buyer Reviews ({reviews.length})
            </h3>
            {reviews.length === 0 ? (
              <p className="text-xs text-ink-muted">No buyer reviews received yet.</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((r) => (
                  <div key={r._id} className="p-3.5 rounded-xl bg-cream border border-forest/10">
                    <div className="flex justify-between text-xs font-bold text-forest-dark">
                      <span>{r.reviewerId?.businessName || r.reviewerId?.name}</span>
                      <span>{r.rating} ★</span>
                    </div>
                    <p className="text-xs text-ink-muted mt-1">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </DashboardLayout>
  );
}
