// Part 3 (Pravallika) - Authentication, JWT & Authorization
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, MessageSquare, PackageCheck, ShieldCheck, Star, Truck } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import Button from '../components/Button';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import CreateGroupModal from '../components/CreateGroupModal';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/formatters';
import api from '../services/api';

export default function SupplierDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [supplier, setSupplier] = useState(null);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/suppliers/${id}`);
        setSupplier(data.supplier);
        setProducts(data.products || []);
        setReviews(data.reviews || []);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const body = loading ? (
    <LoadingSpinner label="Loading supplier profile..." />
  ) : !supplier ? (
    <Card>Supplier not found.</Card>
  ) : (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <Avatar name={supplier.businessName || supplier.name} size="xl" />
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-extrabold text-forest-dark">
                  {supplier.businessName || supplier.name}
                </h1>
                {supplier.isVerified && (
                  <Badge tone="green" icon={ShieldCheck}>
                    Verified Supplier
                  </Badge>
                )}
              </div>
              <p className="text-xs text-ink-muted flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-soil" />
                {supplier.location} • {supplier.businessType}
              </p>
              <p className="text-sm text-ink-muted max-w-2xl pt-1">
                {supplier.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Button
              onClick={() =>
                isAuthenticated
                  ? navigate(`/messages?peer=${supplier._id}`)
                  : navigate('/login')
              }
            >
              <MessageSquare className="w-4 h-4" />
              Chat with Supplier
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-forest/10 text-center">
          <div>
            <p className="text-xl font-extrabold text-forest-dark inline-flex items-center gap-1">
              <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
              {supplier.rating || 4.5}
            </p>
            <p className="text-xs text-ink-muted">{reviews.length} Buyer Reviews</p>
          </div>
          <div>
            <p className="text-xl font-extrabold text-forest-dark inline-flex items-center gap-1">
              <PackageCheck className="w-5 h-5 text-leaf" />
              {supplier.completedOrders || 0}
            </p>
            <p className="text-xs text-ink-muted">Completed Orders</p>
          </div>
          <div>
            <p className="text-xl font-extrabold text-forest-dark inline-flex items-center gap-1">
              <Truck className="w-5 h-5 text-forest" />
              {supplier.reliabilityScore || 94}%
            </p>
            <p className="text-xs text-ink-muted">On-Time Reliability</p>
          </div>
        </div>
      </Card>

      {/* Products */}
      <div className="space-y-4">
        <h2 className="text-lg font-extrabold text-forest-dark">
          Wholesale Product Catalog ({products.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((p) => (
            <ProductCard
              key={p._id}
              product={{ ...p, supplierId: supplier }}
              onStartGroupBuy={
                isAuthenticated && user?.role === 'buyer'
                  ? (prod) => setSelectedProduct(prod)
                  : undefined
              }
            />
          ))}
        </div>
      </div>

      {/* Reviews */}
      <Card>
        <h2 className="text-lg font-extrabold text-forest-dark mb-4">
          Verified Buyer Reviews ({reviews.length})
        </h2>
        {reviews.length === 0 ? (
          <p className="text-sm text-ink-muted">No reviews submitted for this supplier yet.</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <div
                key={rev._id}
                className="p-4 rounded-2xl bg-cream border border-forest/10 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-forest-dark">
                    {rev.reviewerId?.businessName || rev.reviewerId?.name}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700">
                    {rev.rating} <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  </span>
                </div>
                <p className="text-xs text-ink-muted">{rev.comment}</p>
                <p className="text-[10px] text-ink-muted/75">{formatDate(rev.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </Card>

      <CreateGroupModal
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        initialProduct={selectedProduct}
      />
    </div>
  );

  if (isAuthenticated) {
    return <DashboardLayout title="Supplier Profile">{body}</DashboardLayout>;
  }

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">{body}</div>
    </div>
  );
}
