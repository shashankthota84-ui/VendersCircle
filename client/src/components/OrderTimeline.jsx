// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
import { Check, Package, ShieldCheck, Truck, ClipboardCheck, Box } from 'lucide-react';
import { ORDER_STATUS_STEPS, formatDateTime } from '../utils/formatters';

const ICONS = {
  'Order Created': ClipboardCheck,
  'Supplier Confirmed': ShieldCheck,
  Processing: Package,
  Packed: Box,
  Shipped: Truck,
  Delivered: Check,
};

export default function OrderTimeline({ currentStatus = 'Order Created', statusHistory = [] }) {
  const currentIdx = Math.max(0, ORDER_STATUS_STEPS.indexOf(currentStatus));

  const getHistoryEntry = (step) =>
    statusHistory.find((item) => item.status === step);

  return (
    <div className="space-y-4">
      {/* Desktop horizontal stepper */}
      <div className="hidden md:flex items-start justify-between relative pt-2">
        <div className="absolute top-7 left-8 right-8 h-1 bg-mint rounded-full overflow-hidden z-0">
          <div
            className="h-full bg-forest transition-all duration-500"
            style={{
              width: `${(currentIdx / (ORDER_STATUS_STEPS.length - 1)) * 100}%`,
            }}
          />
        </div>

        {ORDER_STATUS_STEPS.map((step, index) => {
          const isCompleted = index <= currentIdx;
          const isCurrent = index === currentIdx;
          const Icon = ICONS[step] || Check;
          const entry = getHistoryEntry(step);

          return (
            <div key={step} className="relative z-10 flex flex-col items-center text-center w-28">
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                  isCompleted
                    ? 'bg-forest border-forest text-white shadow-soft'
                    : 'bg-white border-mint text-ink-muted'
                } ${isCurrent ? 'ring-4 ring-mint' : ''}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <p
                className={`mt-2 text-xs font-bold ${
                  isCompleted ? 'text-forest-dark' : 'text-ink-muted'
                }`}
              >
                {step}
              </p>
              {entry?.updatedAt && (
                <p className="text-[10px] text-ink-muted mt-0.5">
                  {formatDateTime(entry.updatedAt)}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Mobile vertical timeline */}
      <div className="md:hidden space-y-3">
        {ORDER_STATUS_STEPS.map((step, index) => {
          const isCompleted = index <= currentIdx;
          const Icon = ICONS[step] || Check;
          const entry = getHistoryEntry(step);

          return (
            <div key={step} className="flex items-start gap-3">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  isCompleted ? 'bg-forest text-white' : 'bg-mint text-ink-muted'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className={`text-sm font-semibold ${isCompleted ? 'text-forest-dark' : 'text-ink-muted'}`}>
                  {step}
                </p>
                {entry && (
                  <p className="text-xs text-ink-muted">
                    {entry.note} • {formatDateTime(entry.updatedAt)}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
