'use client';

import React, { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Search, MapPin, SlidersHorizontal } from 'lucide-react';

const CITIES = ['Bangalore', 'Mumbai', 'Gurugram', 'Hyderabad', 'Pune', 'Chennai'];

export default function HeroSearch() {
  const router = useRouter();
  const [listingType, setListingType] = useState<'sell' | 'rent' | 'commercial'>('sell');
  const [city, setCity] = useState('');
  const [locality, setLocality] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();

    if (listingType === 'commercial') {
      params.append('property_type', 'commercial');
    } else {
      params.append('listing_type', listingType);
      if (propertyType) params.append('property_type', propertyType);
    }

    if (city) params.append('city', city);
    if (locality) params.append('q', locality);
    if (bedrooms) params.append('bedrooms', bedrooms);
    if (maxPrice) params.append('max_price', maxPrice);

    router.push(`/properties?${params.toString()}`);
  };

  return (
    <div className="w-full max-w-4xl mx-auto text-left">
      <div className="flex items-center space-x-1 mb-2">
        {[
          { id: 'sell', label: 'Buy Properties' },
          { id: 'rent', label: 'Rent Homes' },
          { id: 'commercial', label: 'Commercial' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setListingType(tab.id as 'sell' | 'rent' | 'commercial')}
            className={`px-5 py-2 rounded-t-xl text-xs font-bold transition-all ${
              listingType === tab.id
                ? 'bg-white text-slate-900 shadow-sm border-t-2 border-blue-600'
                : 'bg-slate-900/60 hover:bg-slate-900/80 text-slate-300 backdrop-blur-md'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form
        onSubmit={handleSearch}
        className="bg-white rounded-2xl rounded-tl-none shadow-card border border-slate-200/80 p-4 sm:p-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-3 space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1">
              <MapPin className="w-3.5 h-3.5 text-blue-600" />
              <span>City</span>
            </label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 focus:ring-1 focus:ring-blue-600 focus:outline-none cursor-pointer"
            >
              <option value="">All Metros</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-6 space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1">
              <Search className="w-3.5 h-3.5 text-blue-600" />
              <span>Locality, Builder or Landmark</span>
            </label>
            <input
              type="text"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder="e.g. Indiranagar, Whitefield, Bandra, Hitec City..."
              className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:ring-1 focus:ring-blue-600 focus:outline-none placeholder:text-slate-400"
            />
          </div>

          <div className="md:col-span-3 flex items-end">
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold py-2 px-4 rounded-lg shadow-sm flex items-center justify-center space-x-1.5 text-xs transition-all"
            >
              <Search className="w-4 h-4" />
              <span>Search Listings</span>
            </button>
          </div>
        </div>

        <div className="mt-3.5 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-400 text-[11px] flex items-center space-x-1">
            <SlidersHorizontal className="w-3 h-3" />
            <span>Filters:</span>
          </span>

          {listingType !== 'commercial' && (
            <div className="flex items-center space-x-1">
              {['1', '2', '3', '4+'].map((bhk) => (
                <button
                  type="button"
                  key={bhk}
                  onClick={() => setBedrooms(bedrooms === bhk ? '' : bhk)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                    bedrooms === bhk
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {bhk} BHK
                </button>
              ))}
            </div>
          )}

          {listingType !== 'commercial' && (
            <div className="flex items-center space-x-1">
              {[
                { label: 'Apartment', val: 'apartment' },
                { label: 'Villa', val: 'villa' },
                { label: 'Plot', val: 'plot' },
              ].map((type) => (
                <button
                  type="button"
                  key={type.val}
                  onClick={() => setPropertyType(propertyType === type.val ? '' : type.val)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                    propertyType === type.val
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          )}

          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="bg-slate-100 text-slate-700 font-semibold px-2.5 py-1 rounded-md border-none focus:ring-1 focus:ring-blue-600 cursor-pointer text-xs"
          >
            <option value="">Budget: Any</option>
            {listingType === 'rent' ? (
              <>
                <option value="25000">Under ₹25,000</option>
                <option value="50000">Under ₹50,000</option>
                <option value="100000">Under ₹1 Lakh</option>
                <option value="200000">Under ₹2 Lakhs</option>
              </>
            ) : (
              <>
                <option value="5000000">Under ₹50 Lakhs</option>
                <option value="10000000">Under ₹1 Crore</option>
                <option value="20000000">Under ₹2 Crores</option>
                <option value="50000000">Under ₹5 Crores</option>
              </>
            )}
          </select>
        </div>
      </form>
    </div>
  );
}
