import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format price in Indian Rupee format (e.g. ₹95 Lakhs, ₹2.5 Cr, ₹45,000/mo)
 */
export function formatPrice(price: number | string, listingType: 'sell' | 'rent' | string = 'sell'): string {
  const num = typeof price === 'string' ? parseFloat(price) : price;
  if (!num || isNaN(num)) return '₹ Price on Request';

  if (listingType === 'rent') {
    return `₹${num.toLocaleString('en-IN')}/mo`;
  }

  if (num >= 10000000) {
    const cr = num / 10000000;
    return `₹${cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(2)} Cr`;
  }

  if (num >= 100000) {
    const lac = num / 100000;
    return `₹${lac % 1 === 0 ? lac.toFixed(0) : lac.toFixed(2)} Lakhs`;
  }

  return `₹${num.toLocaleString('en-IN')}`;
}

/**
 * Format numbers with Indian numbering commas
 */
export function formatNumber(num: number | string): string {
  const n = typeof num === 'string' ? parseFloat(num) : num;
  if (isNaN(n)) return '0';
  return n.toLocaleString('en-IN');
}

/**
 * Capitalize first letter of words
 */
export function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Get readable property type label
 */
export function getPropertyTypeLabel(type: string): string {
  const map: Record<string, string> = {
    apartment: 'Apartment',
    villa: 'Independent Villa',
    independent_house: 'Builder Floor',
    plot: 'Residential Plot',
    commercial: 'Commercial Space',
  };
  return map[type] || capitalize(type || '');
}
