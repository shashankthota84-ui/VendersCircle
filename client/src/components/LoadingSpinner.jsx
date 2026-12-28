// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
import { Sprout } from 'lucide-react';

export default function LoadingSpinner({ label = 'Growing your marketplace view...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-12 h-12 rounded-2xl bg-mint flex items-center justify-center text-forest animate-pulse mb-3">
        <Sprout className="w-6 h-6" />
      </div>
      <p className="text-sm font-medium text-forest-dark">{label}</p>
    </div>
  );
}

export function CardSkeleton({ count = 3 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl border border-forest/10 p-5 animate-pulse space-y-3"
        >
          <div className="h-36 bg-mint/60 rounded-xl" />
          <div className="h-4 bg-mint rounded w-3/4" />
          <div className="h-3 bg-cream-beige rounded w-1/2" />
          <div className="h-2.5 bg-mint/70 rounded-full w-full" />
          <div className="flex justify-between pt-2">
            <div className="h-8 bg-mint/70 rounded-xl w-24" />
            <div className="h-8 bg-mint rounded-xl w-28" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="bg-white rounded-2xl p-5 border border-forest/10 space-y-3">
            <div className="h-4 bg-mint rounded w-1/2" />
            <div className="h-8 bg-mint/70 rounded w-1/3" />
          </div>
        ))}
      </div>
      <CardSkeleton count={3} />
    </div>
  );
}
