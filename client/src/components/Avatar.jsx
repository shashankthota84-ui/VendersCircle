// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
import { getInitials } from '../utils/formatters';

export default function Avatar({ name, src, size = 'md', online = false }) {
  const sizes = {
    xs: 'w-7 h-7 text-[10px]',
    sm: 'w-9 h-9 text-xs',
    md: 'w-11 h-11 text-sm',
    lg: 'w-14 h-14 text-base',
    xl: 'w-20 h-20 text-xl',
  };

  return (
    <div className="relative inline-flex shrink-0">
      {src ? (
        <img
          src={src}
          alt={name}
          className={`${sizes[size] || sizes.md} rounded-full object-cover border-2 border-mint`}
        />
      ) : (
        <div
          className={`${sizes[size] || sizes.md} rounded-full bg-mint text-forest-dark font-bold flex items-center justify-center border border-leaf/25`}
        >
          {getInitials(name)}
        </div>
      )}
      {online && (
        <span
          className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-leaf-fresh border-2 border-white"
          title="Online"
        />
      )}
    </div>
  );
}
