// Part 5 - Public, Auth & Buyer Marketplace Pages
import { useEffect, useState } from 'react';
import { Plus, Sprout } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import GroupOrderCard from '../components/GroupOrderCard';
import Button from '../components/Button';
import SearchBar from '../components/SearchBar';
import EmptyState from '../components/EmptyState';
import { CardSkeleton } from '../components/LoadingSpinner';
import CreateGroupModal from '../components/CreateGroupModal';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';
import { CATEGORIES } from '../utils/formatters';

export default function GroupPurchasesPage() {
  const { user } = useAuth();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [onlyMine, setOnlyMine] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const loadGroups = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/group-orders', {
        params: {
          search: debouncedSearch || undefined,
          category: category !== 'All' ? category : undefined,
          mine: onlyMine ? 'true' : undefined,
        },
      });
      setGroups(data.groupOrders || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGroups();
  }, [debouncedSearch, category, onlyMine]);

  return (
    <DashboardLayout
      title="Group Purchases"
      subtitle="Join open circles to boost order volume or launch a new requirement."
      actions={
        user?.role === 'buyer' && (
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            Create Group Purchase
          </Button>
        )
      }
    >
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-forest/10 p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search group purchases..."
            className="sm:w-72"
          />
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="vc-input w-auto text-xs"
            >
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-forest-dark cursor-pointer">
              <input
                type="checkbox"
                checked={onlyMine}
                onChange={(e) => setOnlyMine(e.target.checked)}
                className="rounded border-forest/30 text-forest focus:ring-leaf"
              />
              My circles only
            </label>
          </div>
        </div>

        {loading ? (
          <CardSkeleton count={6} />
        ) : groups.length === 0 ? (
          <EmptyState
            icon={Sprout}
            title="Your purchasing circle is empty."
            description="Create a group purchase or uncheck 'My circles only' to join open community bulk orders."
            actionLabel={user?.role === 'buyer' ? 'Create Group Purchase' : undefined}
            onAction={() => setCreateOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {groups.map((group) => (
              <GroupOrderCard key={group._id} group={group} />
            ))}
          </div>
        )}
      </div>

      <CreateGroupModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => loadGroups()}
      />
    </DashboardLayout>
  );
}
