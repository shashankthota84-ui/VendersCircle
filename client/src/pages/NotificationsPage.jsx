// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import { useSocket } from '../context/SocketContext';
import { formatDateTime } from '../utils/formatters';

export default function NotificationsPage() {
  const navigate = useNavigate();
  const { notifications, unreadCount, markNotificationRead, markAllRead } = useSocket();

  return (
    <DashboardLayout
      title="Notifications"
      subtitle="Live alerts for bids, order statuses, group milestones, and messages"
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
        <EmptyState
          icon={Bell}
          title="All caught up"
          description="You have no notifications yet."
        />
      ) : (
        <Card padding="p-0" className="divide-y divide-forest/10 overflow-hidden">
          {notifications.map((n) => (
            <div
              key={n._id}
              onClick={() => {
                if (!n.isRead) markNotificationRead(n._id);
                if (n.link) navigate(n.link);
              }}
              className={`px-5 py-4 cursor-pointer hover:bg-mint/30 transition flex items-start justify-between gap-4 ${
                !n.isRead ? 'bg-mint/20' : ''
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="w-2.5 h-2.5 rounded-full bg-leaf-fresh" />}
                  <h4 className="font-bold text-sm text-forest-dark">{n.title}</h4>
                </div>
                <p className="text-xs text-ink-muted">{n.message}</p>
              </div>
              <span className="text-[11px] text-ink-muted shrink-0">
                {formatDateTime(n.createdAt)}
              </span>
            </div>
          ))}
        </Card>
      )}
    </DashboardLayout>
  );
}
