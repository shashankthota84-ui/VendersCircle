// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
import { useState, useEffect } from 'react';

export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

export const CATEGORIES = [
  'All',
  'Grains & Pulses',
  'Fresh Vegetables',
  'Cooking Oils',
  'Spices & Herbs',
  'Dairy & Bakery',
  'Coffee & Beverages',
  'Eco Packaging',
  'Organic Produce',
];

export const PRODUCT_CATEGORIES = CATEGORIES.filter((c) => c !== 'All');

export const ORDER_STATUS_STEPS = [
  'Order Created',
  'Supplier Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Delivered',
];

export const formatINR = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getDaysRemaining = (deadline) => {
  if (!deadline) return 'No deadline';
  const diffMs = new Date(deadline).getTime() - Date.now();
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (days < 0) return 'Closed';
  if (days === 0) return 'Ends today';
  if (days === 1) return '1 day left';
  return `${days} days left`;
};

export const getInitials = (name = '') => {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'VC';
};
