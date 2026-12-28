// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
export default function Card({ children, hover = false, className = '', padding = 'p-5', ...props }) {
  return (
    <div
      className={`bg-white rounded-2xl border border-forest/10 shadow-soft ${
        hover ? 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card hover:border-leaf/30' : ''
      } ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
