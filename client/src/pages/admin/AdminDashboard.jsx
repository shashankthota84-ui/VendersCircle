// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
import { useEffect, useState } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { IndianRupee, ShoppingBag, Sprout, Truck, Users } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import { DashboardSkeleton } from '../../components/LoadingSpinner';
import { formatINR } from '../../utils/formatters';
import api from '../../services/api';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/admin/dashboard');
        setData(res.data);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const stats = data?.stats || {};
  const charts = data?.charts || {};

  const kpis = [
    { label: 'Total Users', value: stats.totalUsers || 0, icon: Users },
    { label: 'Total Suppliers', value: stats.totalSuppliers || 0, icon: Truck },
    { label: 'Active Groups', value: stats.activeGroups || 0, icon: Sprout },
    { label: 'Total Orders', value: stats.totalOrders || 0, icon: ShoppingBag },
    {
      label: 'Transaction Value',
      value: formatINR(stats.totalTransactionValue || 0),
      icon: IndianRupee,
    },
  ];

  return (
    <DashboardLayout
      title="Admin Analytics & Governance"
      subtitle="Real-time platform metrics calculated directly from MongoDB collections"
    >
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {kpis.map((k) => {
              const Icon = k.icon;
              return (
                <Card key={k.label} className="space-y-2">
                  <div className="w-9 h-9 rounded-xl bg-mint text-forest flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <p className="text-xs text-ink-muted font-semibold">{k.label}</p>
                  <p className="text-xl font-extrabold text-forest-dark">{k.value}</p>
                </Card>
              );
            })}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <h3 className="font-bold text-base text-forest-dark mb-4">
                Group Purchases &amp; Orders Over Time
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={charts.timeline || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8F5E9" />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="groupPurchases"
                      name="Group Purchases"
                      stroke="#236B45"
                      fill="#E8F5E9"
                    />
                    <Area
                      type="monotone"
                      dataKey="orders"
                      name="Orders"
                      stroke="#795548"
                      fill="#F1E8D5"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <h3 className="font-bold text-base text-forest-dark mb-4">Top Categories</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={charts.topCategories || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8F5E9" />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Circles" fill="#4F8F52" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          <Card>
            <h3 className="font-bold text-base text-forest-dark mb-4">
              Supplier Performance (Completed Orders &amp; Reliability %)
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.supplierPerformance || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8F5E9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="completedOrders"
                    name="Completed Orders"
                    fill="#174A32"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="reliability"
                    name="Reliability (%)"
                    fill="#76B852"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}
    </DashboardLayout>
  );
}
