// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
const TONES = {
  green: 'bg-mint text-forest-dark border-leaf/25',
  forest: 'bg-forest text-white border-forest-dark',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  soil: 'bg-cream-beige text-soil border-soil/20',
  red: 'bg-red-50 text-red-700 border-red-200',
  gray: 'bg-gray-100 text-gray-700 border-gray-200',
};

export default function Badge({ children, tone = 'green', className = '', icon: Icon }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${TONES[tone] || TONES.green} ${className}`}
    >
      {Icon && <Icon className="w-3.5 h-3.5" />}
      {children}
    </span>
  );
}
