'use client';

import React, { useState, useEffect, FormEvent, ChangeEvent, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Search,
  SlidersHorizontal,
  Building2,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import PropertyCard from '../../components/PropertyCard';
import PropertyFilters from '../../components/PropertyFilters';
import { propertyApi } from '../../lib/api';
import { Property, PropertyQueryParams } from '../../types';

function PropertiesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [properties, setProperties] = useState<Property[]>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 1,
    hasPrevPage: false,
    hasNextPage: false,
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState<boolean>(false);
  const [searchInput, setSearchInput] = useState<string>(searchParams.get('q') || '');

  useEffect(() => {
    const fetchResults = async () => {
      setIsLoading(true);
      const params: PropertyQueryParams = {};
      searchParams.forEach((value, key) => {
        (params as any)[key] = value;
      });

      try {
        const res = await propertyApi.getAll(params);
        if (res.success) {
          setProperties(res.data || []);
          const p = res.pagination || { total: 0, page: 1, limit: 12, totalPages: 1 };
          setPagination({
            ...p,
            hasPrevPage: p.page > 1,
            hasNextPage: p.page < p.totalPages,
          });
        }
      } catch (err) {
        console.error('Error fetching properties', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchResults();
  }, [searchParams]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const currentParams = new URLSearchParams(searchParams.toString());
    if (searchInput.trim()) {
      currentParams.set('q', searchInput.trim());
    } else {
      currentParams.delete('q');
    }
    currentParams.set('page', '1');
    router.push(`/properties?${currentParams.toString()}`);
  };

  const handleSortChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const currentParams = new URLSearchParams(searchParams.toString());
    currentParams.set('sort_by', e.target.value);
    currentParams.set('page', '1');
    router.push(`/properties?${currentParams.toString()}`);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;
    const currentParams = new URLSearchParams(searchParams.toString());
    currentParams.set('page', newPage.toString());
    router.push(`/properties?${currentParams.toString()}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const removeFilterParam = (key: string) => {
    const currentParams = new URLSearchParams(searchParams.toString());
    currentParams.delete(key);
    currentParams.set('page', '1');
    router.push(`/properties?${currentParams.toString()}`);
  };

  const city = searchParams.get('city');
  const listingType = searchParams.get('listing_type');
  const propType = searchParams.get('property_type');
  const bedrooms = searchParams.get('bedrooms');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {city
                ? `Properties in ${city}`
                : listingType === 'rent'
                ? 'Properties for Rent in India'
                : listingType === 'sell'
                ? 'Properties for Sale in India'
                : 'All Real Estate Listings'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Showing{' '}
              <span className="font-bold text-slate-800">
                {isLoading ? '...' : pagination.total.toLocaleString()}
              </span>{' '}
              verified properties found
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by locality, builder or keyword..."
                className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-20 py-2 text-xs text-slate-900 focus:ring-1 focus:ring-blue-600 focus:outline-none shadow-xs"
              />
              <button
                type="submit"
                className="absolute right-1 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-xs px-3 py-1.5 rounded-md transition-colors"
              >
                Search
              </button>
            </div>
          </form>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {city && (
              <span className="inline-flex items-center space-x-1 bg-blue-50 text-blue-700 font-semibold px-2.5 py-1 rounded-md border border-blue-100">
                <span>City: {city}</span>
                <X className="w-3 h-3 cursor-pointer" onClick={() => removeFilterParam('city')} />
              </span>
            )}
            {listingType && listingType !== 'all' && (
              <span className="inline-flex items-center space-x-1 bg-blue-50 text-blue-700 font-semibold px-2.5 py-1 rounded-md border border-blue-100">
                <span>{listingType === 'sell' ? 'For Sale' : 'For Rent'}</span>
                <X className="w-3 h-3 cursor-pointer" onClick={() => removeFilterParam('listing_type')} />
              </span>
            )}
            {propType && (
              <span className="inline-flex items-center space-x-1 bg-blue-50 text-blue-700 font-semibold px-2.5 py-1 rounded-md border border-blue-100">
                <span>Type: {propType}</span>
                <X className="w-3 h-3 cursor-pointer" onClick={() => removeFilterParam('property_type')} />
              </span>
            )}
            {bedrooms && (
              <span className="inline-flex items-center space-x-1 bg-blue-50 text-blue-700 font-semibold px-2.5 py-1 rounded-md border border-blue-100">
                <span>{bedrooms} BHK</span>
                <X className="w-3 h-3 cursor-pointer" onClick={() => removeFilterParam('bedrooms')} />
              </span>
            )}
          </div>

          <div className="flex items-center space-x-3 ml-auto">
            <button
              onClick={() => setIsMobileFiltersOpen(true)}
              className="lg:hidden flex items-center space-x-1.5 bg-white border border-slate-200 text-slate-700 font-semibold px-3 py-1.5 rounded-lg text-xs shadow-xs"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
              <span>Filters</span>
            </button>

            <div className="flex items-center space-x-2 text-xs">
              <span className="text-slate-500 font-semibold hidden sm:inline">Sort By:</span>
              <select
                value={searchParams.get('sort_by') || 'newest'}
                onChange={handleSortChange}
                className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:ring-1 focus:ring-blue-600 focus:outline-none cursor-pointer shadow-xs"
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="area_desc">Area: High to Low</option>
                <option value="views_desc">Most Popular</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-1 sticky top-24">
          <PropertyFilters />
        </aside>

        {isMobileFiltersOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden bg-slate-900/60 backdrop-blur-xs">
            <div className="bg-white w-full max-w-xs h-full p-4 overflow-y-auto ml-auto space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-bold text-slate-900 text-sm">Filter Properties</h3>
                <button
                  onClick={() => setIsMobileFiltersOpen(false)}
                  className="p-1 rounded-lg bg-slate-100 text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <PropertyFilters onApplyMobile={() => setIsMobileFiltersOpen(false)} />
            </div>
          </div>
        )}

        <main className="lg:col-span-3 space-y-8">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-80 bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-card"
                >
                  <div className="w-full h-44 rounded-lg skeleton-shimmer" />
                  <div className="h-4 w-2/3 rounded skeleton-shimmer" />
                  <div className="h-3 w-1/2 rounded skeleton-shimmer" />
                  <div className="h-8 w-full rounded skeleton-shimmer mt-4" />
                </div>
              ))}
            </div>
          ) : properties.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4 shadow-card">
              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto">
                <Building2 className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">No properties found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                We couldn&apos;t find any properties matching your current search and filter criteria. Try adjusting your filters or clearing search keywords.
              </p>
              <button
                onClick={() => router.push('/properties')}
                className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold px-5 py-2 rounded-lg text-xs transition-colors shadow-sm"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {properties.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="pt-8 border-t border-slate-200 flex items-center justify-center space-x-2">
                  <button
                    disabled={!pagination.hasPrevPage}
                    onClick={() => handlePageChange(pagination.page - 1)}
                    className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="flex items-center space-x-1">
                    {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                      let p = i + 1;
                      if (pagination.totalPages > 5 && pagination.page > 3) {
                        p = pagination.page - 2 + i;
                        if (p > pagination.totalPages) p = pagination.totalPages - (4 - i);
                      }
                      return (
                        <button
                          key={p}
                          onClick={() => handlePageChange(p)}
                          className={`w-8 h-8 rounded-lg text-xs font-semibold transition-all ${
                            pagination.page === p
                              ? 'bg-blue-600 text-white shadow-xs'
                              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {p}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    disabled={!pagination.hasNextPage}
                    onClick={() => handlePageChange(pagination.page + 1)}
                    className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-semibold text-slate-500">Loading properties...</p>
        </div>
      }
    >
      <PropertiesContent />
    </Suspense>
  );
}
