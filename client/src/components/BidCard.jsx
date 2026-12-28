// Part 5 (Shashank) - Supplier Bidding & Scoring Algorithm
import { Award, Clock, MapPin, ShieldCheck, Star, Truck } from 'lucide-react';
import Card from './Card';
import Badge from './Badge';
import Button from './Button';
import { formatINR } from '../utils/formatters';

export default function BidCard({
  bid,
  unit = 'kg',
  canSelect = false,
  onSelect,
  isAwarded = false,
}) {
  const supplier = bid.supplierId || {};

  return (
    <Card
      className={`relative ${
        bid.isBestOverall
          ? 'border-2 border-forest ring-2 ring-mint'
          : bid.status === 'accepted'
          ? 'border-2 border-leaf bg-mint/20'
          : ''
      }`}
    >
      {bid.isBestOverall && bid.status !== 'rejected' && (
        <div className="mb-3">
          <Badge tone="forest" icon={Award}>
            Best Overall ({bid.score}/100)
          </Badge>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-bold text-base text-forest-dark">
              {supplier.businessName || supplier.name}
            </h4>
            {supplier.isVerified && (
              <Badge tone="green" icon={ShieldCheck}>
                Verified
              </Badge>
            )}
            {bid.status !== 'pending' && (
              <Badge
                tone={bid.status === 'accepted' ? 'forest' : 'gray'}
                className="capitalize"
              >
                {bid.status}
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {supplier.rating || 4.5} rating
            </span>
            <span className="inline-flex items-center gap-1">
              <Truck className="w-3.5 h-3.5 text-forest" />
              {supplier.reliabilityScore || 94}% reliable
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-soil" />
              {supplier.distanceKm || 15} km away
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-leaf" />
              {bid.deliveryDays} {bid.deliveryDays === 1 ? 'day' : 'days'} delivery
            </span>
          </div>

          {bid.message && (
            <p className="text-xs text-ink-muted bg-cream rounded-xl px-3 py-2 border border-forest/5 mt-2">
              “{bid.message}”
            </p>
          )}
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
          <div className="text-right">
            <div className="text-xl font-extrabold text-forest-dark">
              {formatINR(bid.pricePerUnit)}
              <span className="text-xs font-medium text-ink-muted">/{unit}</span>
            </div>
            <p className="text-xs text-ink-muted">
              Max qty: {bid.quantity} {unit} • Score:{' '}
              <span className="font-bold text-forest">{bid.score}/100</span>
            </p>
          </div>

          {canSelect && !isAwarded && bid.status === 'pending' && (
            <Button size="sm" onClick={() => onSelect?.(bid)}>
              Select Supplier
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
