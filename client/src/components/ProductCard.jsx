// Part 2 (Arjun) - Product CRUD APIs & MongoDB Integration
import { MapPin, Package, ShieldCheck, Star } from 'lucide-react';
import Card from './Card';
import Badge from './Badge';
import Button from './Button';
import { formatINR } from '../utils/formatters';

export default function ProductCard({
  product,
  onStartGroupBuy,
  onEdit,
  onDelete,
  isSupplierOwner = false,
}) {
  const supplier = product.supplierId || {};

  return (
    <Card hover padding="p-0" className="overflow-hidden flex flex-col">
      <div className="relative h-44 bg-mint/40 overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
        />
        <div className="absolute top-3 left-3">
          <Badge tone="green">{product.category}</Badge>
        </div>
        {supplier.isVerified && (
          <div className="absolute top-3 right-3">
            <Badge tone="forest" icon={ShieldCheck}>
              Verified
            </Badge>
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-base text-forest-dark line-clamp-1">
              {product.name}
            </h3>
            <span className="text-base font-extrabold text-forest whitespace-nowrap">
              {formatINR(product.price)}
              <span className="text-xs font-medium text-ink-muted">/{product.unit}</span>
            </span>
          </div>

          <p className="text-xs text-ink-muted mt-1.5 line-clamp-2 leading-relaxed">
            {product.description || 'Quality wholesale product sourced directly for small businesses.'}
          </p>

          <div className="mt-3 pt-3 border-t border-forest/10 space-y-1.5 text-xs text-ink-muted">
            {supplier.businessName && (
              <div className="flex items-center justify-between">
                <span className="font-semibold text-ink">{supplier.businessName}</span>
                {supplier.rating && (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {supplier.rating}
                  </span>
                )}
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1">
                <Package className="w-3.5 h-3.5 text-leaf" />
                MOQ: {product.minOrderQuantity} {product.unit}
              </span>
              <span>Stock: {product.stock} {product.unit}</span>
            </div>
            {supplier.location && (
              <div className="flex items-center gap-1 text-[11px]">
                <MapPin className="w-3 h-3 text-soil" />
                <span className="truncate">{supplier.location}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          {isSupplierOwner ? (
            <>
              <Button variant="secondary" size="sm" className="flex-1" onClick={() => onEdit?.(product)}>
                Edit
              </Button>
              <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => onDelete?.(product)}>
                Delete
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              className="w-full"
              onClick={() => onStartGroupBuy?.(product)}
            >
              Start Group Buy
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
