// Part 3 (Pravallika) - Authentication, JWT & Authorization
import { useEffect, useState } from 'react';
import { Truck } from 'lucide-react';
import Navbar from '../components/Navbar';
import DashboardLayout from '../layouts/DashboardLayout';
import SupplierCard from '../components/SupplierCard';
import SearchBar from '../components/SearchBar';
import EmptyState from '../components/EmptyState';
import { CardSkeleton } from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';
import api from '../services/api';

export default function SuppliersPage() {
  const { isAuthenticated } = useAuth();
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/suppliers', {
          params: {
            search: debouncedSearch || undefined,
            verifiedOnly: verifiedOnly ? 'true' : undefined,
          },
        });
        setSuppliers(data.suppliers || []);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, [debouncedSearch, verifiedOnly]);

  const body = (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-forest/10 p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search suppliers by name, specialty, or city..."
          className="sm:w-80"
        />
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-forest-dark cursor-pointer">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className="rounded border-forest/30 text-forest focus:ring-leaf"
          />
          Verified Suppliers Only
        </label>
      </div>

      {loading ? (
        <CardSkeleton count={6} />
      ) : suppliers.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="No suppliers matched your filter"
          description="Try clearing your search or unchecking the verified filter."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {suppliers.map((s) => (
            <SupplierCard key={s._id} supplier={s} />
          ))}
        </div>
      )}
    </div>
  );

  if (isAuthenticated) {
    return (
      <DashboardLayout
        title="Supplier Marketplace"
        subtitle="Discover verified farms, agricultural collectives, and wholesale distributors."
      >
        {body}
      </DashboardLayout>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-forest-dark">Verified Suppliers</h1>
          <p className="text-sm text-ink-muted mt-1">
            Reliable agricultural and wholesale partners competing to fulfill your group orders.
          </p>
        </div>
        {body}
      </div>
    </div>
  );
}
