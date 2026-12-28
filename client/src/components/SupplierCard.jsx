// Part 3 (Pravallika) - Authentication, JWT & Authorization
import { Link } from 'react-router-dom';
import { MapPin, PackageCheck, ShieldCheck, Star, Truck } from 'lucide-react';
import Card from './Card';
import Avatar from './Avatar';
import Badge from './Badge';
import Button from './Button';

export default function SupplierCard({ supplier }) {
  return (
    <Card hover className="flex flex-col justify-between space-y-4">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar name={supplier.businessName || supplier.name} src={supplier.avatar} size="lg" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-bold text-base text-forest-dark truncate">
                  {supplier.businessName || supplier.name}
                </h3>
                {supplier.isVerified && (
                  <ShieldCheck
                    className="w-4 h-4 text-forest shrink-0"
                    title="Verified Supplier"
                  />
                )}
              </div>
              <p className="text-xs text-ink-muted flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-soil shrink-0" />
                <span className="truncate">{supplier.location}</span>
              </p>
            </div>
          </div>

          <Badge tone={supplier.isVerified ? 'green' : 'amber'}>
            {supplier.isVerified ? 'Verified' : 'Pending'}
          </Badge>
        </div>

        <p className="text-xs text-ink-muted line-clamp-2 leading-relaxed">
          {supplier.description || 'Trusted regional agricultural and wholesale supplier.'}
        </p>

        <div className="grid grid-cols-3 gap-2 bg-cream rounded-xl p-3 border border-forest/5 text-center">
          <div>
            <div className="flex items-center justify-center gap-1 text-sm font-bold text-forest-dark">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {supplier.rating || '4.5'}
            </div>
            <p className="text-[10px] text-ink-muted">Rating</p>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1 text-sm font-bold text-forest-dark">
              <PackageCheck className="w-3.5 h-3.5 text-leaf" />
              {supplier.completedOrders || 0}
            </div>
            <p className="text-[10px] text-ink-muted">Orders</p>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1 text-sm font-bold text-forest-dark">
              <Truck className="w-3.5 h-3.5 text-forest" />
              {supplier.reliabilityScore || 94}%
            </div>
            <p className="text-[10px] text-ink-muted">Reliability</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(supplier.specialties?.length
            ? supplier.specialties
            : supplier.productsPreview?.map((p) => p.category) || ['Wholesale']
          )
            .filter((v, i, a) => a.indexOf(v) === i)
            .slice(0, 3)
            .map((tag) => (
              <span
                key={tag}
                className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-mint/70 text-forest-dark"
              >
                {tag}
              </span>
            ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-forest/10 gap-3">
        <div className="text-xs">
          <span className="text-ink-muted">Price range: </span>
          <span className="font-bold text-forest-dark">{supplier.priceRange || '₹30 - ₹500'}</span>
        </div>
        <Link to={`/suppliers/${supplier._id}`}>
          <Button size="sm" variant="secondary">
            View Supplier
          </Button>
        </Link>
      </div>
    </Card>
  );
}
