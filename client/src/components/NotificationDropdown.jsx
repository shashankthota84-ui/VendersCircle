// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Gavel,
  MessageSquare,
  PackageCheck,
  ShieldCheck,
  Sprout,
  Truck,
} from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import { formatDateTime } from '../utils/formatters';

const TYPE_ICONS = {
  new_bid: Gavel,
  bid_accepted: ShieldCheck,
  group_almost_full: Sprout,
  group_joined: Sprout,
  order_status: Truck,
  new_message: MessageSquare,
  supplier_verified: ShieldCheck,
  general: PackageCheck,
};

export default function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const { notifications, unreadCount, markNotificationRead, markAllRead } = useSocket();

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleClick = (notif) => {
    if (!notif.isRead) {
      markNotificationRead(notif._id);
    }
    setOpen(false);
    if (notif.link) {
      navigate(notif.link);
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="relative p-2.5 rounded-xl bg-white border border-forest/10 hover:bg-mint/60 text-forest-dark transition"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-leaf-fresh text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-forest/15 shadow-card overflow-hidden z-50">
          <div className="px-4 py-3 border-b border-forest/10 bg-cream/70 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-forest-dark">Notifications</span>
              {unreadCount > 0 && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-mint text-forest-dark">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-xs font-semibold text-forest hover:underline inline-flex items-center gap-1"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-forest/5">
            {notifications.length === 0 ? (
              <div className="py-10 px-4 text-center text-xs text-ink-muted">
                No notifications yet. Live updates appear here!
              </div>
            ) : (
              notifications.slice(0, 15).map((notif) => {
                const Icon = TYPE_ICONS[notif.type] || Bell;
                return (
                  <button
                    key={notif._id}
                    type="button"
                    onClick={() => handleClick(notif)}
                    className={`w-full text-left px-4 py-3 hover:bg-mint/30 transition flex items-start gap-3 ${
                      !notif.isRead ? 'bg-mint/20' : ''
                    }`}
                  >
                    <div className="w-9 h-9 rounded-xl bg-mint text-forest flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-forest-dark truncate">
                          {notif.title}
                        </p>
                        {!notif.isRead && (
                          <span className="w-2 h-2 rounded-full bg-leaf-fresh shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-ink-muted line-clamp-2 mt-0.5">
                        {notif.message}
                      </p>
                      <p className="text-[10px] text-ink-muted/80 mt-1">
                        {formatDateTime(notif.createdAt)}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
