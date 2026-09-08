import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  Building2,
  MapPin,
  Bed,
  Bath,
  Maximize2,
  CheckCircle2,
  Layers,
  Car,
  Compass,
  Eye,
  ShieldCheck,
  ArrowLeft,
  Sparkles,
  Edit3,
} from 'lucide-react';
import { propertyApi } from '../../../lib/api';
import { Property } from '../../../types';
import { formatPrice, formatNumber, getPropertyTypeLabel, safeParseArray, getImageUrl, FALLBACK_PROPERTY_IMAGE } from '../../../lib/utils';
import EmiCalculator from '../../../components/EmiCalculator';
import SimilarProperties from '../../../components/SimilarProperties';
import DetailInquiryCard from './DetailInquiryCard';

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  try {
    const res = await propertyApi.getById(params.id);
    if (!res.success || !res.data) {
      return {
        title: 'Property Not Found | 242acres',
      };
    }

    const prop = res.data;
    const bhkPrefix = prop.bedrooms > 0 ? `${prop.bedrooms} BHK ` : '';
    const typeLabel = getPropertyTypeLabel(prop.property_type);
    const purpose = prop.listing_type === 'rent' ? 'Rent' : 'Sale';
    const priceText = formatPrice(prop.price, prop.listing_type);

    const title = `${bhkPrefix}${typeLabel} for ${purpose} in ${prop.locality}, ${prop.city} - ${priceText}`;
    const description = `Verified ${bhkPrefix}${typeLabel} available for ${purpose} at ${prop.locality}, ${prop.city}. Area: ${prop.area_sqft} sqft. Direct contact with owner, 0% brokerage on 242acres.`;

    const images = safeParseArray(prop.images);
    const mainImg = getImageUrl(images[0]);

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        url: `https://242acres.vercel.app/properties/${prop.slug || prop.id}`,
        siteName: '242acres',
        images: [
          {
            url: mainImg,
            width: 1200,
            height: 630,
            alt: title,
          },
        ],
        type: 'article',
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [mainImg],
      },
    };
  } catch (err) {
    return {
      title: 'Property Details | 242acres',
    };
  }
}

export default async function PropertyDetailPage({ params }: { params: { id: string } }) {
  let property: Property | null = null;

  try {
    const res = await propertyApi.getById(params.id);
    if (res.success && res.data) {
      property = res.data;
    }
  } catch (err) {
    console.error('Error fetching property', err);
  }

  if (!property) {
    notFound();
  }

  const rawImages = safeParseArray(property.images);
  const images = rawImages.length > 0 ? rawImages : [FALLBACK_PROPERTY_IMAGE];
  const amenities = safeParseArray(property.amenities);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: property.title,
    description: property.description,
    image: images.map(getImageUrl),
    url: `https://242acres.vercel.app/properties/${property.slug || property.id}`,
    offers: {
      '@type': 'Offer',
      price: property.price,
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: property.address,
      addressLocality: property.locality,
      addressRegion: property.state,
      postalCode: property.pincode,
      addressCountry: 'IN',
    },
    ...(property.latitude && property.longitude
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: property.latitude,
            longitude: property.longitude,
          },
        }
      : {}),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="flex items-center justify-between text-xs text-slate-500">
        <Link
          href="/properties"
          className="inline-flex items-center space-x-1.5 font-bold text-slate-700 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to all properties</span>
        </Link>
        <div className="flex items-center space-x-3 font-medium">
          <div className="hidden sm:flex items-center space-x-1.5">
            <Link href="/" className="hover:text-slate-900">Home</Link>
            <span>/</span>
            <Link href={`/properties?city=${property.city}`} className="hover:text-slate-900">{property.city}</Link>
            <span>/</span>
            <span className="text-slate-800 font-semibold">{property.locality}</span>
          </div>

          <Link
            href={`/properties/${property.id}/edit`}
            className="inline-flex items-center space-x-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold px-3 py-1.5 rounded-lg border border-blue-200 transition-colors text-xs"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Listing</span>
          </Link>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded text-xs font-semibold uppercase tracking-wider text-white ${
                property.listing_type === 'rent' ? 'bg-amber-600' : 'bg-blue-600'
              }`}
            >
              {property.listing_type === 'rent' ? 'For Rent' : 'For Sale'}
            </span>
            <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded text-xs font-medium">
              {getPropertyTypeLabel(property.property_type)}
            </span>
            {property.featured && (
              <span className="bg-slate-900 text-white px-2.5 py-0.5 rounded text-xs font-medium flex items-center space-x-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>Verified</span>
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {property.title}
          </h1>

          <p className="flex items-center text-xs text-slate-500">
            <MapPin className="w-4 h-4 mr-1 text-slate-400 shrink-0" />
            <span>
              {property.address}, {property.locality}, {property.city} - {property.pincode}
            </span>
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-card md:text-right shrink-0">
          <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">
            Total Price
          </span>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {formatPrice(property.price, property.listing_type)}
          </div>
          {property.price_per_sqft && property.listing_type !== 'rent' && (
            <span className="text-xs font-medium text-slate-500 block mt-0.5">
              ₹{formatNumber(Math.round(property.price_per_sqft))} per sq.ft
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 h-[400px] rounded-2xl overflow-hidden shadow-card">
        <div className="md:col-span-8 relative h-full bg-slate-900">
          <img
            src={getImageUrl(images[0])}
            alt={property.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="hidden md:grid md:col-span-4 grid-rows-2 gap-3 h-full">
          {[1, 2].map((idx) => {
            const imgPath = images[idx] || images[0];
            return (
              <div key={idx} className="relative h-full bg-slate-900 overflow-hidden">
                <img
                  src={getImageUrl(imgPath)}
                  alt={`${property.title} preview ${idx}`}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-card">
            <h3 className="text-base font-bold text-slate-900 mb-3.5">Property Overview</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <Bed className="w-4 h-4 text-blue-600 mb-1" />
                <span className="text-[10px] text-slate-400 font-semibold block uppercase">Bedrooms</span>
                <span className="text-sm font-bold text-slate-900">
                  {property.bedrooms > 0 ? `${property.bedrooms} BHK` : 'Plot'}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <Bath className="w-4 h-4 text-blue-600 mb-1" />
                <span className="text-[10px] text-slate-400 font-semibold block uppercase">Bathrooms</span>
                <span className="text-sm font-bold text-slate-900">{property.bathrooms || 1}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <Maximize2 className="w-4 h-4 text-blue-600 mb-1" />
                <span className="text-[10px] text-slate-400 font-semibold block uppercase">Carpet Area</span>
                <span className="text-sm font-bold text-slate-900">{property.area_sqft} sqft</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <Compass className="w-4 h-4 text-blue-600 mb-1" />
                <span className="text-[10px] text-slate-400 font-semibold block uppercase">Furnishing</span>
                <span className="text-sm font-bold text-slate-900 capitalize">
                  {property.furnishing?.replace('-', ' ')}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <Layers className="w-4 h-4 text-blue-600 mb-1" />
                <span className="text-[10px] text-slate-400 font-semibold block uppercase">Floor</span>
                <span className="text-sm font-bold text-slate-900">
                  {property.floor_number} of {property.total_floors}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <Car className="w-4 h-4 text-blue-600 mb-1" />
                <span className="text-[10px] text-slate-400 font-semibold block uppercase">Parking</span>
                <span className="text-sm font-bold text-slate-900">
                  {property.parking && property.parking > 0 ? `${property.parking} Covered` : 'None'}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <Eye className="w-4 h-4 text-blue-600 mb-1" />
                <span className="text-[10px] text-slate-400 font-semibold block uppercase">Views</span>
                <span className="text-sm font-bold text-slate-900">{property.views_count || 1}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <ShieldCheck className="w-4 h-4 text-emerald-600 mb-1" />
                <span className="text-[10px] text-slate-400 font-semibold block uppercase">Listing ID</span>
                <span className="text-sm font-bold text-slate-900">#{property.id}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-card space-y-3">
            <h3 className="text-base font-bold text-slate-900">Description</h3>
            <div className="text-xs text-slate-600 leading-relaxed whitespace-pre-line font-medium">
              {property.description}
            </div>
          </div>

          {amenities.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-card space-y-3">
              <h3 className="text-base font-bold text-slate-900">Amenities & Features</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {amenities.map((amenity, idx) => (
                  <div key={idx} className="flex items-center space-x-2 text-xs font-semibold text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-card">
            <h3 className="text-base font-bold text-slate-900 mb-4">Location & Neighborhood</h3>
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-xs text-slate-700">
                <Building2 className="w-4 h-4 text-slate-400" />
                <span className="font-semibold">{property.address}</span>
              </div>
              <p className="text-xs text-slate-500 pl-6">
                Locality: <strong className="text-slate-800">{property.locality}</strong>, City: <strong className="text-slate-800">{property.city}</strong>, State: <strong className="text-slate-800">{property.state}</strong> (PIN: {property.pincode})
              </p>
            </div>
          </div>

          {property.listing_type !== 'rent' && (
            <EmiCalculator initialPrice={property.price} />
          )}
        </div>

        <div className="lg:col-span-4 space-y-6 sticky top-20">
          <DetailInquiryCard property={property} />
        </div>
      </div>

      <div className="pt-8 border-t border-slate-200">
        <SimilarProperties currentPropertyId={property.id} />
      </div>
    </div>
  );
}
