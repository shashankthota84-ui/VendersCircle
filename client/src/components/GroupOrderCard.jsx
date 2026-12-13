import { Link } from 'react-router-dom';
import { Clock, MapPin, Users, Gavel } from 'lucide-react';
import Card from './Card';
import Badge from './Badge';
import ProgressBar from './ProgressBar';
import Button from './Button';
import { formatINR, getDaysRemaining } from '../utils/formatters';

const STATUS_TONE = {
  open: 'green',
  bidding: 'forest',
  awarded: 'soil',
  completed: 'gray',
  cancelled: 'red',
};

export default function GroupOrderCard({ group, actionLabel = 'View Group', onAction }) {
  const pct = group.targetQuantity
    ? Math.min(100, Math.round((group.currentQuantity / group.targetQuantity) * 100))
    : 0;

  return (
    <Card hover padding="p-0" className="overflow-hidden flex flex-col justify-between">
      <div>
        <div className="relative h-36 bg-mint/50 overflow-hidden">
          <img
            src={group.image}
            alt={group.product}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
          />
          <div className="absolute top-3 left-3 flex gap-1.5">
            <Badge tone={STATUS_TONE[group.status] || 'green'} className="capitalize">
              {group.status === 'bidding' ? 'Bids Open' : group.status}
            </Badge>
          </div>
          <div className="absolute top-3 right-3">
            <Badge tone="soil">{group.category}</Badge>
          </div>
        </div>

        <div className="p-5 space-y-3.5">
          <div>
            <h3 className="font-bold text-base text-forest-dark line-clamp-1">
              {group.product}
            </h3>
            <div className="flex items-center justify-between mt-1 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin className="w-3.5 h-3.5 text-soil shrink-0" />
                {group.deliveryLocation}
              </span>
              <span className="font-bold text-forest whitespace-nowrap ml-2">
                Target {formatINR(group.targetPrice)}/{group.unit}
              </span>
            </div>
          </div>

          <ProgressBar
            value={group.currentQuantity}
            max={group.targetQuantity}
            showLabel
          />

          <div className="flex items-center justify-between text-xs text-ink-muted pt-1">
            <span className="inline-flex items-center gap-1 font-medium text-forest-dark">
              <Users className="w-3.5 h-3.5 text-leaf" />
              {group.participants?.length || 1} businesses
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-soil" />
              {getDaysRemaining(group.deadline)}
            </span>
          </div>
        </div>
      </div>

      <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3 border-t border-forest/5">
        <div className="text-xs text-ink-muted inline-flex items-center gap-1">
          <Gavel className="w-3.5 h-3.5 text-forest" />
          <span>{group.bidCount || 0} bids</span>
        </div>

        {onAction ? (
          <Button size="sm" onClick={() => onAction(group)}>
            {actionLabel}
          </Button>
        ) : (
          <Link to={`/group-orders/${group._id}`}>
            <Button size="sm">{actionLabel}</Button>
          </Link>
        )}
      </div>
    </Card>
  );
}
