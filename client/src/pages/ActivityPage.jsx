// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Star } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { Button, Card, CardSkeleton, EmptyState } from '../components/UI';
import { useSocket } from '../context/SocketContext';
import { formatDate, formatDateTime } from '../utils/formatters';
import api from '../services/api';

export default function ActivityPage({ mode = 'notifications' }) {
  const navigate = useNavigate();
  const { notifications, unreadCount, markNotificationRead, markAllRead } = useSocket();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(mode === 'reviews');

  useEffect(() => {
    if (mode !== 'reviews') return;
    setLoading(true);
    api.get('/reviews/my')
      .then(({ data }) => setReviews(data.reviews || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [mode]);

  if (mode === 'reviews') {
    return (
      <DashboardLayout title="Reviews" subtitle="Supplier feedback submitted across your fulfilled group orders">
        {loading ? (
          <CardSkeleton count={3} />
        ) : reviews.length === 0 ? (
          <EmptyState icon={Star} title="No reviews yet" description="Once an order is delivered, you can rate and review the supplier from your Orders page." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((rev) => (
              <Card key={rev._id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-forest-dark">{rev.supplierId?.businessName || rev.supplierId?.name}</h3>
                  <span className="inline-flex items-center gap-1 font-bold text-sm text-amber-700">
                    {rev.rating} <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  </span>
                </div>
                <p className="text-sm text-ink-muted leading-relaxed">“{rev.comment}”</p>
                <p className="text-xs text-ink-muted/80 pt-1">Reviewed on {formatDate(rev.createdAt)}</p>
              </Card>
            ))}
          </div>
        )}
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Notifications"
      subtitle="Alerts for bids, order statuses, group milestones, and messages"
      actions={
        unreadCount > 0 && (
          <Button variant="secondary" size="sm" onClick={markAllRead}>
            <CheckCheck className="w-4 h-4" />
            Mark All Read
          </Button>
        )
      }
    >
      {notifications.length === 0 ? (
        <EmptyState icon={Bell} title="All caught up" description="You have no notifications yet." />
      ) : (
        <Card padding="p-0" className="divide-y divide-forest/10 overflow-hidden">
          {notifications.map((n) => (
            <div
              key={n._id}
              onClick={() => { if (!n.isRead) markNotificationRead(n._id); if (n.link) navigate(n.link); }}
              className={`px-5 py-4 cursor-pointer hover:bg-mint/30 transition flex items-start justify-between gap-4 ${!n.isRead ? 'bg-mint/20' : ''}`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="w-2.5 h-2.5 rounded-full bg-leaf-fresh" />}
                  <h4 className="font-bold text-sm text-forest-dark">{n.title}</h4>
                </div>
                <p className="text-xs text-ink-muted">{n.message}</p>
              </div>
              <span className="text-[11px] text-ink-muted shrink-0">{formatDateTime(n.createdAt)}</span>
            </div>
          ))}
        </Card>
      )}
    </DashboardLayout>
  );
}
