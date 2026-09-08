export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'user' | 'owner' | 'agent' | 'admin';
  created_at?: string;
}

export type PropertyType = 'apartment' | 'villa' | 'independent_house' | 'plot' | 'commercial';
export type ListingType = 'sell' | 'rent';
export type PropertyStatus = 'available' | 'under_offer' | 'sold' | 'rented';
export type FurnishingType = 'unfurnished' | 'semi-furnished' | 'fully-furnished';

export interface Property {
  id: number;
  owner_id?: number;
  owner_name?: string;
  owner_email?: string;
  owner_phone?: string;
  owner_role?: string;
  owner_avatar?: string;
  title: string;
  slug: string;
  description: string;
  property_type: PropertyType;
  listing_type: ListingType;
  price: number;
  price_per_sqft?: number | null;
  area_sqft: number;
  bedrooms: number;
  bathrooms: number;
  balconies?: number;
  furnishing: FurnishingType;
  parking?: number;
  floor_number?: number;
  total_floors?: number;
  address: string;
  locality: string;
  city: string;
  state: string;
  pincode: string;
  latitude?: number | null;
  longitude?: number | null;
  amenities: string[] | string;
  images: string[] | string;
  featured?: boolean;
  status: PropertyStatus;
  views_count?: number;
  created_at: string;
  updated_at?: string;
}

export interface PropertyFormData {
  title: string;
  description: string;
  property_type: PropertyType;
  listing_type: ListingType;
  price: string;
  area_sqft: string;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  furnishing: FurnishingType;
  parking: number;
  floor_number: number;
  total_floors: number;
  address: string;
  locality: string;
  city: string;
  state: string;
  pincode: string;
  amenities: string[];
  status?: PropertyStatus;
}

export interface Inquiry {
  id: number;
  property_id: number;
  property_title?: string;
  property_city?: string;
  property_locality?: string;
  user_id?: number | null;
  name: string;
  email: string;
  phone: string;
  message: string;
  preferred_time?: string;
  status: 'new' | 'contacted' | 'closed';
  created_at: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasMore: boolean;
  };
  errors?: Array<{ field: string; message: string }>;
}

export interface PropertyQueryParams {
  q?: string;
  city?: string;
  locality?: string;
  property_type?: string;
  listing_type?: string;
  min_price?: number | string;
  max_price?: number | string;
  bedrooms?: string;
  furnishing?: string;
  amenities?: string;
  sort_by?: 'price_asc' | 'price_desc' | 'newest' | 'area_desc' | 'views_desc';
  page?: number | string;
  limit?: number | string;
}
