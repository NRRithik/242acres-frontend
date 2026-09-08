'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Property } from '../types';
import { propertyApi } from '../lib/api';
import PropertyCard from './PropertyCard';

interface SimilarPropertiesProps {
  propertyId?: number;
  currentPropertyId?: number;
}

export default function SimilarProperties({ propertyId, currentPropertyId }: SimilarPropertiesProps) {
  const targetId = propertyId || currentPropertyId;
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!targetId) {
      setIsLoading(false);
      return;
    }

    const fetchSimilar = async () => {
      setIsLoading(true);
      try {
        const res = await propertyApi.getSimilar(targetId);
        if (res.success && Array.isArray(res.data)) {
          setProperties(res.data);
        } else {
          setProperties([]);
        }
      } catch (err) {
        console.error('Failed to load similar properties', err);
        setProperties([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSimilar();
  }, [targetId]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3].map((n) => (
          <div key={n} className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-card">
            <div className="h-44 bg-slate-100 rounded-lg animate-pulse" />
            <div className="h-4 bg-slate-100 rounded w-3/4 animate-pulse" />
            <div className="h-3 bg-slate-100 rounded w-1/2 animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  if (properties.length === 0) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-1 text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Recommendation Match</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Similar Properties in this Micro-Market
          </h2>
        </div>
        <Link
          href="/properties"
          className="hidden sm:flex items-center space-x-1 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
        >
          <span>View More</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {properties.map((property) => (
          <PropertyCard key={property.id} property={property} />
        ))}
      </div>
    </div>
  );
}
