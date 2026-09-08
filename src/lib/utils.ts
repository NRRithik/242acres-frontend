import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const FALLBACK_PROPERTY_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80';

export function safeParseArray(val: any): string[] {
  if (!val) return [];
  if (Array.isArray(val)) {
    return val.filter((item) => typeof item === 'string' && item.trim().length > 0);
  }
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return [];
    try {
      let parsed = JSON.parse(trimmed);
      if (typeof parsed === 'string') {
        parsed = JSON.parse(parsed);
      }
      if (Array.isArray(parsed)) {
        return parsed.filter((item) => typeof item === 'string' && item.trim().length > 0);
      }
      if (typeof parsed === 'string' && parsed.trim().length > 0) {
        return [parsed.trim()];
      }
    } catch (e) {
      return trimmed
        .split(',')
        .map((s) => s.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
    }
  }
  return [];
}

export function getImageUrl(path?: string | null): string {
  if (!path || typeof path !== 'string' || !path.trim()) {
    return FALLBACK_PROPERTY_IMAGE;
  }
  const cleanPath = path.trim();
  if (cleanPath.startsWith('http://') || cleanPath.startsWith('https://') || cleanPath.startsWith('blob:')) {
    return cleanPath;
  }
  const backendBase =
    process.env.NEXT_PUBLIC_API_URL ||
    (typeof window !== 'undefined' && window.location.hostname === 'localhost'
      ? 'http://localhost:5000'
      : 'https://two42acres-backend.onrender.com');

  const normalizedBase = backendBase.replace(/\/+$/, '');
  const normalizedPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
  return `${normalizedBase}${normalizedPath}`;
}

export function safeNumber(val: any, fallback = 0): number {
  if (val === null || val === undefined || val === '') return fallback;
  const num = typeof val === 'number' ? val : parseFloat(String(val).replace(/,/g, ''));
  return isNaN(num) ? fallback : num;
}

export function formatPrice(price: number | string, listingType: 'sell' | 'rent' | string = 'sell'): string {
  const num = safeNumber(price);
  if (!num || num <= 0) return '₹ Price on Request';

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

export function formatNumber(num: number | string): string {
  const n = safeNumber(num);
  return n.toLocaleString('en-IN');
}

export function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function getPropertyTypeLabel(type: string): string {
  const map: Record<string, string> = {
    apartment: 'Apartment / Flat',
    villa: 'Independent Villa',
    independent_house: 'Builder Floor',
    plot: 'Residential Plot',
    commercial: 'Commercial Space',
  };
  return map[type] || capitalize(type || '');
}
