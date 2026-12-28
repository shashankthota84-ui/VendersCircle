// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
import { Sprout } from 'lucide-react';
import Button from './Button';

export default function EmptyState({
  icon: Icon = Sprout,
  title = 'Nothing here yet',
  description = 'Get started by creating a new entry.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="bg-white rounded-3xl border border-dashed border-leaf/35 p-10 text-center max-w-lg mx-auto my-6">
      <div className="w-14 h-14 rounded-2xl bg-mint text-forest flex items-center justify-center mx-auto mb-4">
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-bold text-forest-dark mb-1.5">{title}</h3>
      <p className="text-sm text-ink-muted mb-5 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction}>{actionLabel}</Button>
      )}
    </div>
  );
}
