// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import { CardSkeleton } from '../components/LoadingSpinner';
import api from '../services/api';
import { formatDate } from '../utils/formatters';

export default function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/reviews/my');
        setReviews(data.reviews || []);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <DashboardLayout
      title="Reviews"
      subtitle="Supplier feedback submitted across your fulfilled group orders"
    >
      {loading ? (
        <CardSkeleton count={3} />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews yet"
          description="Once an order is delivered, you can rate and review the supplier from your Orders page."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((rev) => (
            <Card key={rev._id} className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-forest-dark">
                  {rev.supplierId?.businessName || rev.supplierId?.name}
                </h3>
                <span className="inline-flex items-center gap-1 font-bold text-sm text-amber-700">
                  {rev.rating} <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                </span>
              </div>
              <p className="text-sm text-ink-muted leading-relaxed">“{rev.comment}”</p>
              <p className="text-xs text-ink-muted/80 pt-1">
                Reviewed on {formatDate(rev.createdAt)}
              </p>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
