import { ApiResponse, Property, PropertyQueryParams, User, Inquiry } from '../types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface FetchClientOptions extends RequestInit {
  _isRetry?: boolean;
}

/**
 * Generic Fetcher wrapper with automatic JWT token refresh, error formatting, and Authorization header injection
 */
async function fetchClient<T = any>(endpoint: string, options: FetchClientOptions = {}): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  // Only set Content-Type to application/json if not FormData
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  // Attach token from localStorage if available in browser
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    if (token && !headers['Authorization']) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const config: RequestInit = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));

    // Handle 401 Unauthorized / Token Expired with Automatic Silent Refresh
    if (response.status === 401 && typeof window !== 'undefined' && !options._isRetry) {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken && endpoint !== '/auth/refresh-token' && endpoint !== '/auth/login') {
        try {
          const refreshRes = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken }),
          });

          const refreshData = await refreshRes.json();
          if (refreshRes.ok && refreshData.success && refreshData.data?.accessToken) {
            localStorage.setItem('accessToken', refreshData.data.accessToken);
            if (refreshData.data.refreshToken) {
              localStorage.setItem('refreshToken', refreshData.data.refreshToken);
            }

            // Retry original request with the fresh access token
            const retryHeaders = {
              ...headers,
              Authorization: `Bearer ${refreshData.data.accessToken}`,
            };
            return fetchClient<T>(endpoint, { ...options, headers: retryHeaders, _isRetry: true });
          }
        } catch (refreshErr) {
          console.warn('[Auth] Silent token refresh failed, logging out cleanly.');
        }
      }

      // If refresh also failed or no token was present
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      if (typeof window !== 'undefined' && window.dispatchEvent) {
        window.dispatchEvent(new CustomEvent('session-expired'));
      }

      const error: any = new Error('Your session has expired. Please sign in to continue.');
      error.status = 401;
      error.data = { message: 'Your session has expired. Please sign in to continue.' };
      throw error;
    }

    if (!response.ok) {
      let message = data.message || `Request failed (${response.status})`;
      if (data.code === 'TOKEN_EXPIRED' || response.status === 401) {
        message = 'Your session has expired. Please sign in again.';
      }

      const error: any = new Error(message);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (err) {
    throw err;
  }
}

// -------------------------------------------------------------
// API Services with TypeScript typings
// -------------------------------------------------------------

export const authApi = {
  login: (credentials: { email: string; password: string }) =>
    fetchClient<{ user: User; accessToken: string; refreshToken: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),

  register: (userData: { name: string; email: string; password: string; phone?: string; role?: string }) =>
    fetchClient<{ user: User; accessToken: string; refreshToken: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  getMe: () => fetchClient<{ user: User }>('/auth/me'),

  logout: (refreshToken?: string | null) =>
    fetchClient('/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    }),

  refreshToken: (refreshToken: string) =>
    fetchClient<{ user: User; accessToken: string; refreshToken: string }>('/auth/refresh-token', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    }),
};

export const propertyApi = {
  getAll: (params: PropertyQueryParams = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, String(val));
      }
    });
    return fetchClient<Property[]>(`/properties?${query.toString()}`, { cache: 'no-store' });
  },

  getById: (identifier: string | number) =>
    fetchClient<Property>(`/properties/${identifier}`, { cache: 'no-store' }),

  getSimilar: (id: string | number) =>
    fetchClient<Property[]>(`/properties/${id}/similar`, { cache: 'no-store' }),

  getMyListings: (page = 1, limit = 20) =>
    fetchClient<Property[]>(`/properties/my-listings?page=${page}&limit=${limit}`),

  create: (formData: FormData) => {
    return fetchClient<Property>('/properties', {
      method: 'POST',
      body: formData,
    });
  },

  update: (id: string | number, updateData: FormData | Partial<Property>) =>
    fetchClient<Property>(`/properties/${id}`, {
      method: 'PUT',
      body: updateData instanceof FormData ? updateData : JSON.stringify(updateData),
    }),

  delete: (id: string | number) =>
    fetchClient(`/properties/${id}`, {
      method: 'DELETE',
    }),
};

export const inquiryApi = {
  create: (inquiryData: Partial<Inquiry> & { hp_company?: string }) =>
    fetchClient<Inquiry>('/inquiries', {
      method: 'POST',
      body: JSON.stringify(inquiryData),
    }),

  getOwnerLeads: (page = 1, limit = 20) =>
    fetchClient<Inquiry[]>(`/inquiries/owner-leads?page=${page}&limit=${limit}`),

  updateStatus: (id: number, status: 'new' | 'contacted' | 'closed') =>
    fetchClient<Inquiry>(`/inquiries/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};

export const statsApi = {
  getStats: () =>
    fetchClient<{
      totalProperties: number;
      totalInquiries: number;
      cityDistribution: Array<{ city: string; count: number }>;
      propertyTypeDistribution: Array<{ property_type: string; count: number }>;
      featuredProperties: Property[];
    }>('/stats', { cache: 'no-store' }),
};

export { API_BASE_URL };
