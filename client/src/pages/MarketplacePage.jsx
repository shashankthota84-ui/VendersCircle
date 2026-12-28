// Part 2 (Arjun) - Product CRUD APIs & MongoDB Integration
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Plus, Sprout } from 'lucide-react';
import Navbar from '../components/Navbar';
import DashboardLayout from '../layouts/DashboardLayout';
import SearchBar from '../components/SearchBar';
import ProductCard from '../components/ProductCard';
import GroupOrderCard from '../components/GroupOrderCard';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import { CardSkeleton } from '../components/LoadingSpinner';
import CreateGroupModal from '../components/CreateGroupModal';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';
import { CATEGORIES } from '../utils/formatters';
import api from '../services/api';

export default function MarketplacePage() {
  const { isAuthenticated, user } = useAuth();
  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState('groups'); // 'groups' | 'products'
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [location, setLocation] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');

  const debouncedSearch = useDebounce(search, 300);
  const debouncedLocation = useDebounce(location, 300);

  const [groups, setGroups] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const fetchMarketplace = async () => {
    setLoading(true);
    try {
      const [gRes, pRes] = await Promise.all([
        api.get('/group-orders', {
          params: {
            search: debouncedSearch || undefined,
            category: category !== 'All' ? category : undefined,
            status: status !== 'All' ? status : undefined,
            location: debouncedLocation || undefined,
            maxPrice: maxPrice || undefined,
          },
        }),
        api.get('/products', {
          params: {
            search: debouncedSearch || undefined,
            category: category !== 'All' ? category : undefined,
            location: debouncedLocation || undefined,
            maxPrice: maxPrice || undefined,
            minRating: minRating || undefined,
          },
        }),
      ]);
      setGroups(gRes.data.groupOrders || []);
      setProducts(pRes.data.products || []);
    } catch {
      // handled silently
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarketplace();
  }, [debouncedSearch, category, status, debouncedLocation, maxPrice, minRating]);

  const handleStartGroupFromProduct = (product) => {
    setSelectedProduct(product);
    setCreateOpen(true);
  };

  const content = (
    <div className="space-y-6">
      {/* Tabs & Filters */}
      <div className="bg-white rounded-2xl border border-forest/10 p-4 sm:p-5 space-y-4 shadow-soft">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-xl bg-mint/60 border border-leaf/15">
            <button
              type="button"
              onClick={() => setTab('groups')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                tab === 'groups'
                  ? 'bg-forest text-white shadow-xs'
                  : 'text-forest-dark hover:bg-white/60'
              }`}
            >
              Group Purchases ({groups.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('products')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                tab === 'products'
                  ? 'bg-forest text-white shadow-xs'
                  : 'text-forest-dark hover:bg-white/60'
              }`}
            >
              Supplier Catalog ({products.length})
            </button>
          </div>

          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search rice, oil, coffee, packaging..."
            className="w-full sm:w-80"
          />
        </div>

        {/* Filter bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="vc-input text-xs"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Filter by city / hub (e.g., Bengaluru)"
            className="vc-input text-xs"
          />

          <input
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max price per unit (₹)"
            className="vc-input text-xs"
          />

          {tab === 'groups' ? (
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="vc-input text-xs"
            >
              <option value="All">Status: All</option>
              <option value="open">Open</option>
              <option value="bidding">Bids Open</option>
              <option value="awarded">Awarded</option>
              <option value="completed">Completed</option>
            </select>
          ) : (
            <select
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              className="vc-input text-xs"
            >
              <option value="">Rating: Any</option>
              <option value="4.5">4.5+ Stars</option>
              <option value="4">4.0+ Stars</option>
            </select>
          )}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <CardSkeleton count={6} />
      ) : tab === 'groups' ? (
        groups.length === 0 ? (
          <EmptyState
            icon={Sprout}
            title="No matching group purchases"
            description="Try adjusting your filters or start a new purchasing circle for this product."
            actionLabel={user?.role === 'buyer' ? 'Create Group Purchase' : undefined}
            onAction={() => setCreateOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {groups.map((g) => (
              <GroupOrderCard key={g._id} group={g} />
            ))}
          </div>
        )
      ) : products.length === 0 ? (
        <EmptyState
          icon={Filter}
          title="No matching supplier products"
          description="Try clearing your search or category filter."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((p) => (
            <ProductCard
              key={p._id}
              product={p}
              onStartGroupBuy={
                isAuthenticated && user?.role === 'buyer'
                  ? handleStartGroupFromProduct
                  : undefined
              }
            />
          ))}
        </div>
      )}

      <CreateGroupModal
        isOpen={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setSelectedProduct(null);
        }}
        initialProduct={selectedProduct}
        onCreated={() => fetchMarketplace()}
      />
    </div>
  );

  if (isAuthenticated) {
    return (
      <DashboardLayout
        title="Marketplace"
        subtitle="Explore active group purchasing circles and verified supplier catalogs."
        actions={
          user?.role === 'buyer' && (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="w-4 h-4" />
              Create Group Purchase
            </Button>
          )
        }
      >
        {content}
      </DashboardLayout>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-forest-dark">VendorCircle Marketplace</h1>
          <p className="text-sm text-ink-muted mt-1">
            Live group purchases and wholesale catalogs across grains, produce, oils, and packaging.
          </p>
        </div>
        {content}
      </div>
    </div>
  );
}
