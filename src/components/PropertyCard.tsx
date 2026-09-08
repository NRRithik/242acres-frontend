'use client';

import React, { useState, MouseEvent } from 'react';
import Link from 'next/link';
import {
  Bed,
  Bath,
  Maximize2,
  MapPin,
  ShieldCheck,
  PhoneCall,
  Heart,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Property } from '../types';
import { formatPrice, formatNumber, safeParseArray, getImageUrl, FALLBACK_PROPERTY_IMAGE } from '../lib/utils';
import InquiryModal from './InquiryModal';

interface PropertyCardProps {
  property: Property;
}

export default function PropertyCard({ property }: PropertyCardProps) {
  const [isInquiryOpen, setIsInquiryOpen] = useState<boolean>(false);
  const [currentImgIndex, setCurrentImgIndex] = useState<number>(0);
  const [isFavorited, setIsFavorited] = useState<boolean>(false);

  if (!property) return null;

  const rawImages = safeParseArray(property.images);
  const images = rawImages.length > 0 ? rawImages : [FALLBACK_PROPERTY_IMAGE];

  const handleNextImage = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImgIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrevImage = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImgIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const toggleFavorite = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFavorited(!isFavorited);
  };

  const displayImg = getImageUrl(images[currentImgIndex] || images[0]);
  const propertyLink = `/properties/${property.slug || property.id}`;

  return (
    <>
      <div className="group bg-white rounded-xl overflow-hidden border border-slate-200 hover:border-slate-300 shadow-card hover:shadow-card-hover transition-all duration-200 flex flex-col">
        <div className="relative w-full h-52 bg-slate-100 overflow-hidden">
          <Link href={propertyLink} className="block w-full h-full">
            <img
              src={displayImg}
              alt={property.title || 'Property listing'}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              loading="lazy"
              onError={(e: any) => {
                e.target.onerror = null;
                e.target.src = FALLBACK_PROPERTY_IMAGE;
              }}
            />
          </Link>

          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 z-10">
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-semibold tracking-wide text-white ${
                property.listing_type === 'rent' ? 'bg-amber-600' : 'bg-blue-600'
              }`}
            >
              {property.listing_type === 'rent' ? 'For Rent' : 'For Sale'}
            </span>
            {property.featured && (
              <span className="bg-slate-900/90 backdrop-blur-sm text-white px-2 py-0.5 rounded text-[11px] font-medium border border-white/10">
                Verified
              </span>
            )}
          </div>

          <button
            onClick={toggleFavorite}
            className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-rose-600 shadow-sm flex items-center justify-center transition-colors z-10"
            title="Save Property"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isFavorited ? 'fill-rose-600 text-rose-600' : ''
              }`}
            />
          </button>

          {images.length > 1 && (
            <div className="absolute inset-y-0 inset-x-2 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <button
                type="button"
                onClick={handlePrevImage}
                aria-label="Previous photo"
                className="w-7 h-7 rounded-full bg-slate-900/60 hover:bg-slate-900 text-white flex items-center justify-center pointer-events-auto transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextImage}
                aria-label="Next photo"
                className="w-7 h-7 rounded-full bg-slate-900/60 hover:bg-slate-900 text-white flex items-center justify-center pointer-events-auto transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-baseline justify-between">
              <span className="text-lg font-bold text-slate-900 tracking-tight">
                {formatPrice(property.price, property.listing_type)}
              </span>
              {property.price_per_sqft && property.listing_type !== 'rent' && (
                <span className="text-xs text-slate-500 font-medium">
                  ₹{formatNumber(Math.round(property.price_per_sqft))}/sqft
                </span>
              )}
            </div>

            <Link href={propertyLink} className="block group-hover:text-blue-600 transition-colors mt-1">
              <h3 className="text-sm font-semibold text-slate-800 line-clamp-1">
                {property.title || 'Untitled Property'}
              </h3>
            </Link>

            <p className="flex items-center text-xs text-slate-500 mt-1">
              <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400 shrink-0" />
              <span className="truncate">
                {property.locality || ''}{property.locality && property.city ? ', ' : ''}{property.city || ''}
              </span>
            </p>

            <div className="grid grid-cols-3 gap-1.5 py-2 px-2.5 bg-slate-50 rounded-lg border border-slate-100 text-slate-700 text-xs font-medium mt-3">
              <div className="flex items-center space-x-1">
                <Bed className="w-3.5 h-3.5 text-slate-500" />
                <span className="truncate">{property.bedrooms > 0 ? `${property.bedrooms} BHK` : 'Plot'}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Bath className="w-3.5 h-3.5 text-slate-500" />
                <span className="truncate">{property.bathrooms || 1} Bath</span>
              </div>
              <div className="flex items-center space-x-1">
                <Maximize2 className="w-3.5 h-3.5 text-slate-500" />
                <span className="truncate">{property.area_sqft || 0} sqft</span>
              </div>
            </div>
          </div>

          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center space-x-1 text-xs text-slate-500 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span className="truncate max-w-[120px]">{property.owner_name || 'Verified Owner'}</span>
            </div>

            <button
              type="button"
              onClick={() => setIsInquiryOpen(true)}
              className="inline-flex items-center space-x-1 bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-medium px-3 py-1.5 rounded-md text-xs transition-colors shadow-xs"
            >
              <PhoneCall className="w-3 h-3" />
              <span>Contact</span>
            </button>
          </div>
        </div>
      </div>

      {isInquiryOpen && (
        <InquiryModal
          property={property}
          onClose={() => setIsInquiryOpen(false)}
        />
      )}
    </>
  );
}
