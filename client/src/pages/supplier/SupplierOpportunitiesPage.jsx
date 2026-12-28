// Part 5 (Shashank) - Supplier Bidding & Scoring Algorithm
import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Clock, Gavel, MapPin, Sprout, Users } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import SearchBar from '../../components/SearchBar';
import EmptyState from '../../components/EmptyState';
import { CardSkeleton } from '../../components/LoadingSpinner';
import SubmitBidModal from '../../components/SubmitBidModal';
import { useDebounce } from '../../hooks/useDebounce';
import { CATEGORIES, formatINR, getDaysRemaining } from '../../utils/formatters';
import api from '../../services/api';

export default function SupplierOpportunitiesPage() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState('All');
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bidTarget, setBidTarget] = useState(null);

  const debouncedSearch = useDebounce(search, 300);

  const loadOpportunities = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/group-orders', {
        params: {
          search: debouncedSearch || undefined,
          category: category !== 'All' ? category : undefined,
        },
      });
      setGroups(
        (data.groupOrders || []).filter((g) => ['open', 'bidding'].includes(g.status))
      );
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOpportunities();
  }, [debouncedSearch, category]);

  return (
    <DashboardLayout
      title="Group Opportunities"
      subtitle="Submit competitive wholesale bids to pooled business orders"
    >
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-forest/10 p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search opportunities by product or location..."
            className="sm:w-80"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="vc-input w-auto text-xs"
          >
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <CardSkeleton count={6} />
        ) : groups.length === 0 ? (
          <EmptyState
            icon={Sprout}
            title="No matching open opportunities"
            description="Try clearing your category or search filters."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {groups.map((opp) => (
              <Card key={opp._id} hover className="flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Badge tone="green">{opp.category}</Badge>
                    <span className="text-xs font-bold text-soil inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {getDaysRemaining(opp.deadline)}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-forest-dark">{opp.product}</h3>
                  <p className="text-xs text-ink-muted line-clamp-2">{opp.description}</p>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="font-bold text-forest-dark">
                      {opp.currentQuantity}/{opp.targetQuantity} {opp.unit}
                    </span>
                    <span className="font-bold text-forest">
                      Target {formatINR(opp.targetPrice)}/{opp.unit}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-leaf" />
                      {opp.participants?.length || 1} businesses
                    </span>
                    <span className="inline-flex items-center gap-1 truncate max-w-[150px]">
                      <MapPin className="w-3.5 h-3.5 text-soil" />
                      {opp.deliveryLocation}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button className="flex-1" size="sm" onClick={() => setBidTarget(opp)}>
                    <Gavel className="w-4 h-4" />
                    Submit Bid
                  </Button>
                  <Link to={`/group-orders/${opp._id}`}>
                    <Button size="sm" variant="outline">
                      View
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <SubmitBidModal
        isOpen={Boolean(bidTarget)}
        onClose={() => setBidTarget(null)}
        groupOrder={bidTarget}
        onSubmitted={() => loadOpportunities()}
      />
    </DashboardLayout>
  );
}
