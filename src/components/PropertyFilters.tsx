'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SlidersHorizontal, RotateCcw, Check } from 'lucide-react';

const CITIES = ['Bangalore', 'Mumbai', 'Gurugram', 'Hyderabad', 'Pune', 'Chennai'];

const PROPERTY_TYPES = [
  { id: 'apartment', label: 'Apartments / Flats' },
  { id: 'villa', label: 'Independent Villas' },
  { id: 'independent_house', label: 'Builder Floors' },
  { id: 'plot', label: 'Plots / Land' },
  { id: 'commercial', label: 'Commercial' },
];

const BHK_OPTIONS = ['1', '2', '3', '4+'];

const FURNISHING_OPTIONS = [
  { id: 'unfurnished', label: 'Unfurnished' },
  { id: 'semi-furnished', label: 'Semi-Furnished' },
  { id: 'fully-furnished', label: 'Fully-Furnished' },
];

const AMENITIES_LIST = [
  'Swimming Pool',
  'Clubhouse',
  '24x7 Security',
  'Power Backup',
  'Gymnasium',
  "Children's Play Area",
  'EV Charging Station',
  'Landscaped Garden',
];

interface PropertyFiltersProps {
  onApplyMobile?: () => void;
}

export default function PropertyFilters({ onApplyMobile }: PropertyFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [city, setCity] = useState(searchParams.get('city') || '');
  const [listingType, setListingType] = useState(searchParams.get('listing_type') || 'all');
  const [selectedTypes, setSelectedTypes] = useState<string[]>(
    searchParams.get('property_type') ? searchParams.get('property_type')!.split(',') : []
  );
  const [minPrice, setMinPrice] = useState(searchParams.get('min_price') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max_price') || '');
  const [selectedBhk, setSelectedBhk] = useState<string[]>(
    searchParams.get('bedrooms') ? searchParams.get('bedrooms')!.split(',') : []
  );
  const [furnishing, setFurnishing] = useState(searchParams.get('furnishing') || '');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(
    searchParams.get('amenities') ? searchParams.get('amenities')!.split(',') : []
  );
  const [sortBy, setSortBy] = useState(searchParams.get('sort_by') || 'newest');

  useEffect(() => {
    setCity(searchParams.get('city') || '');
    setListingType(searchParams.get('listing_type') || 'all');
    setSelectedTypes(
      searchParams.get('property_type') ? searchParams.get('property_type')!.split(',') : []
    );
    setMinPrice(searchParams.get('min_price') || '');
    setMaxPrice(searchParams.get('max_price') || '');
    setSelectedBhk(searchParams.get('bedrooms') ? searchParams.get('bedrooms')!.split(',') : []);
    setFurnishing(searchParams.get('furnishing') || '');
    setSelectedAmenities(
      searchParams.get('amenities') ? searchParams.get('amenities')!.split(',') : []
    );
    setSortBy(searchParams.get('sort_by') || 'newest');
  }, [searchParams]);

  const toggleType = (id: string) => {
    setSelectedTypes((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const toggleBhk = (bhk: string) => {
    setSelectedBhk((prev) =>
      prev.includes(bhk) ? prev.filter((b) => b !== bhk) : [...prev, bhk]
    );
  };

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const handleApply = () => {
    const params = new URLSearchParams();
    const existingQ = searchParams.get('q');
    if (existingQ) params.append('q', existingQ);

    if (city) params.append('city', city);
    if (listingType && listingType !== 'all') params.append('listing_type', listingType);
    if (selectedTypes.length > 0) params.append('property_type', selectedTypes.join(','));
    if (minPrice) params.append('min_price', minPrice);
    if (maxPrice) params.append('max_price', maxPrice);
    if (selectedBhk.length > 0) params.append('bedrooms', selectedBhk.join(','));
    if (furnishing) params.append('furnishing', furnishing);
    if (selectedAmenities.length > 0) params.append('amenities', selectedAmenities.join(','));
    if (sortBy) params.append('sort_by', sortBy);

    params.append('page', '1');

    router.push(`/properties?${params.toString()}`);
    if (onApplyMobile) onApplyMobile();
  };

  const handleReset = () => {
    setCity('');
    setListingType('all');
    setSelectedTypes([]);
    setMinPrice('');
    setMaxPrice('');
    setSelectedBhk([]);
    setFurnishing('');
    setSelectedAmenities([]);
    setSortBy('newest');
    router.push('/properties');
    if (onApplyMobile) onApplyMobile();
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-5 shadow-card">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-1.5 text-slate-900 font-bold text-sm">
          <SlidersHorizontal className="w-4 h-4 text-blue-600" />
          <span>Filters</span>
        </div>
        <button
          onClick={handleReset}
          className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center space-x-1 transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset All</span>
        </button>
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          Purpose
        </label>
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg text-xs font-semibold">
          {['all', 'sell', 'rent'].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setListingType(type)}
              className={`py-1.5 rounded-md transition-all capitalize ${
                listingType === type
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {type === 'all' ? 'All' : type === 'sell' ? 'Buy' : 'Rent'}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          City
        </label>
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 focus:ring-1 focus:ring-blue-600 focus:outline-none cursor-pointer"
        >
          <option value="">All Cities</option>
          {CITIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          Bedrooms
        </label>
        <div className="flex flex-wrap gap-1">
          {BHK_OPTIONS.map((bhk) => {
            const isSelected = selectedBhk.includes(bhk);
            return (
              <button
                key={bhk}
                type="button"
                onClick={() => toggleBhk(bhk)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {bhk} BHK
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          Property Type
        </label>
        <div className="space-y-1.5">
          {PROPERTY_TYPES.map((type) => {
            const isChecked = selectedTypes.includes(type.id);
            return (
              <label
                key={type.id}
                onClick={() => toggleType(type.id)}
                className="flex items-center space-x-2 text-xs text-slate-700 font-medium cursor-pointer hover:text-slate-900 select-none"
              >
                <div
                  className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${
                    isChecked
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </div>
                <span>{type.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          Price Range (INR)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min Price"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:ring-1 focus:ring-blue-600 focus:outline-none"
          />
          <input
            type="number"
            placeholder="Max Price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:ring-1 focus:ring-blue-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          Furnishing
        </label>
        <select
          value={furnishing}
          onChange={(e) => setFurnishing(e.target.value)}
          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:ring-1 focus:ring-blue-600 focus:outline-none cursor-pointer"
        >
          <option value="">Any Furnishing</option>
          {FURNISHING_OPTIONS.map((f) => (
            <option key={f.id} value={f.id}>{f.label}</option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          Amenities
        </label>
        <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
          {AMENITIES_LIST.map((amenity) => {
            const isChecked = selectedAmenities.includes(amenity);
            return (
              <label
                key={amenity}
                onClick={() => toggleAmenity(amenity)}
                className="flex items-center space-x-2 text-xs text-slate-700 cursor-pointer hover:text-slate-900 select-none"
              >
                <div
                  className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${
                    isChecked
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </div>
                <span>{amenity}</span>
              </label>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={handleApply}
        className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold py-2 px-4 rounded-lg shadow-sm text-xs transition-all"
      >
        Apply Filters
      </button>
    </div>
  );
}
