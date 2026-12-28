// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
import { Link } from 'react-router-dom';

export default function BrandLogo({ showTagline = false, to = '/', size = 'md', dark = false }) {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  const content = (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-2xl bg-forest-dark flex items-center justify-center shadow-soft relative overflow-hidden`}
      >
        <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Outer circular community ring */}
          <circle
            cx="20"
            cy="20"
            r="14"
            stroke="#76B852"
            strokeWidth="2.5"
            strokeDasharray="66 12"
            strokeLinecap="round"
          />
          {/* Leaf shape inside circle */}
          <path
            d="M27.5 12.5C21 12.5 14.5 16.5 14 24.5C14 24.5 19.5 26 24.5 21.5C27.5 18.8 28 15 27.5 12.5Z"
            fill="#E8F5E9"
          />
          <path
            d="M13 27C15.5 23.5 19.5 19.5 25 16"
            stroke="#236B45"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Community nodes */}
          <circle cx="20" cy="6" r="2.2" fill="#E8F5E9" />
          <circle cx="9" cy="27.5" r="2" fill="#76B852" />
        </svg>
      </div>
      <div className="leading-tight">
        <span className={`${textSize} font-extrabold tracking-tight ${dark ? 'text-white' : 'text-forest-dark'}`}>
          Vendor<span className={dark ? 'text-leaf-fresh' : 'text-forest'}>Circle</span>
        </span>
        {showTagline && (
          <p className={`text-[11px] font-medium tracking-wide ${dark ? 'text-mint/80' : 'text-soil'}`}>
            Grow Together. Buy Smarter.
          </p>
        )}
      </div>
    </div>
  );

  if (to) {
    return <Link to={to}>{content}</Link>;
  }
  return content;
}
