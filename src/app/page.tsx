import React from 'react';
import Link from 'next/link';
import {
  Building2,
  ShieldCheck,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Compass,
  MapPin,
  Sparkles,
} from 'lucide-react';
import HeroSearch from '../components/HeroSearch';
import PropertyCard from '../components/PropertyCard';
import { propertyApi, statsApi } from '../lib/api';
import { Property } from '../types';

const CITY_CARDS = [
  {
    name: 'Bangalore',
    tagline: 'Silicon Valley of India',
    img: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=600&q=80',
    count: '16,400+ Properties',
  },
  {
    name: 'Mumbai',
    tagline: 'Financial Capital',
    img: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=600&q=80',
    count: '14,800+ Properties',
  },
  {
    name: 'Gurugram',
    tagline: 'Cyber Hub & Golf Course',
    img: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=600&q=80',
    count: '8,900+ Properties',
  },
  {
    name: 'Hyderabad',
    tagline: 'Cyberabad & HITEC City',
    img: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=600&q=80',
    count: '11,200+ Properties',
  },
  {
    name: 'Pune',
    tagline: 'IT & Cultural Center',
    img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
    count: '7,500+ Properties',
  },
  {
    name: 'Chennai',
    tagline: 'OMR & Coastal Belt',
    img: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80',
    count: '6,300+ Properties',
  },
];

const PROPERTY_CATEGORIES = [
  {
    type: 'apartment',
    title: 'Flats & Apartments',
    desc: '1, 2, 3 & 4 BHK gated community societies',
    icon: Building2,
    href: '/properties?property_type=apartment',
  },
  {
    type: 'villa',
    title: 'Independent Luxury Villas',
    desc: 'Private gated villas with garden & club access',
    icon: Sparkles,
    href: '/properties?property_type=villa',
  },
  {
    type: 'plot',
    title: 'Residential Plots',
    desc: 'Government & authority approved layouts',
    icon: Compass,
    href: '/properties?property_type=plot',
  },
  {
    type: 'commercial',
    title: 'Commercial Spaces',
    desc: 'Offices, retail spaces, shops & showrooms',
    icon: TrendingUp,
    href: '/properties?property_type=commercial',
  },
];

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let featuredProperties: Property[] = [];
  let totalPropertiesCount = 50000;

  try {
    const statsRes = await statsApi.getStats();
    if (statsRes.success && statsRes.data) {
      featuredProperties = statsRes.data.featuredProperties || [];
      if (statsRes.data.totalProperties > 0) {
        totalPropertiesCount = statsRes.data.totalProperties;
      }
    }
  } catch (err: any) {
    if (err?.digest !== 'DYNAMIC_SERVER_USAGE') {
      console.error('Failed to load stats on homepage', err);
    }
  }

  if (featuredProperties.length === 0) {
    try {
      const propRes = await propertyApi.getAll({ limit: 6, sort_by: 'newest' });
      if (propRes.success && propRes.data) {
        featuredProperties = propRes.data;
      }
    } catch (e) {}
  }

  return (
    <div className="space-y-16 pb-20">
      <section className="relative pt-12 pb-20 md:pt-16 md:pb-24 bg-[#0f172a] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex items-center space-x-2 bg-slate-800/80 border border-slate-700/80 px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-300">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Zero Brokerage • 100% Direct Owner Verification</span>
          </div>

          <div className="space-y-3 max-w-3xl mx-auto">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Find Your Ideal Home Across India&apos;s Prime Metros
            </h1>
            <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto font-normal leading-relaxed">
              Explore 50,000+ verified apartments, luxury villas, builder floors, and residential plots with instant direct owner contact.
            </p>
          </div>

          <div className="pt-2">
            <HeroSearch />
          </div>

          <div className="pt-6 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto text-center border-t border-slate-800/80">
            <div>
              <div className="text-xl sm:text-2xl font-bold text-white">{totalPropertiesCount.toLocaleString()}+</div>
              <div className="text-[11px] text-slate-400 font-medium mt-0.5">Active Listings</div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold text-white">0%</div>
              <div className="text-[11px] text-slate-400 font-medium mt-0.5">Brokerage Commission</div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold text-white">100%</div>
              <div className="text-[11px] text-slate-400 font-medium mt-0.5">Verified Contacts</div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold text-white">&lt; 50ms</div>
              <div className="text-[11px] text-slate-400 font-medium mt-0.5">Fast Search Queries</div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-blue-600 flex items-center space-x-1 mb-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>Metropolitan Hubs</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Explore Properties by Metro City
            </h2>
          </div>
          <Link
            href="/properties"
            className="hidden sm:flex items-center space-x-1 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
          >
            <span>View All Cities</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {CITY_CARDS.map((city) => (
            <Link
              key={city.name}
              href={`/properties?city=${city.name}`}
              className="group relative rounded-xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-200 bg-slate-900 h-56 flex flex-col justify-end p-3.5 border border-slate-200"
            >
              <img
                src={city.img}
                alt={city.name}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-70"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

              <div className="relative z-10 text-white space-y-0.5">
                <h3 className="font-bold text-base text-white group-hover:text-blue-300 transition-colors">
                  {city.name}
                </h3>
                <p className="text-[11px] text-slate-300 line-clamp-1">{city.tagline}</p>
                <span className="inline-block mt-1 text-[10px] font-semibold bg-white/20 backdrop-blur-md px-1.5 py-0.5 rounded text-white">
                  {city.count}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-blue-600 flex items-center space-x-1 mb-1">
              <Building2 className="w-3.5 h-3.5" />
              <span>Verified Listings</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Featured Properties on 242acres
            </h2>
          </div>
          <Link
            href="/properties"
            className="flex items-center space-x-1 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
          >
            <span>Explore All Listings</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredProperties.slice(0, 6).map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-8">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Browse by Property Types
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Choose from ready-to-move flats, independent builder floors, luxury villas, and plots.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PROPERTY_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.type}
                href={cat.href}
                className="group bg-white rounded-xl border border-slate-200 p-5 shadow-card hover:shadow-card-hover transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-3 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-base text-slate-900 group-hover:text-blue-600 transition-colors">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{cat.desc}</p>
                </div>

                <div className="mt-5 flex items-center text-xs font-semibold text-blue-600 group-hover:translate-x-0.5 transition-transform">
                  <span>Browse Listings</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center space-x-1.5 bg-emerald-950/80 text-emerald-400 border border-emerald-800 px-3 py-1 rounded-full text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Zero Brokerage Platform</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Are You a Property Owner, Builder or Real Estate Agent?
              </h2>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Post your property in under 2 minutes. Receive genuine inquiries directly on your dashboard and phone without paying hefty brokerage fees.
              </p>

              <div className="space-y-2 pt-1 text-xs text-slate-300">
                {[
                  '100% direct buyer and tenant communication',
                  'Post free listings across top metros in India',
                  'Built-in spam protection and inquiry management',
                ].map((item, i) => (
                  <div key={i} className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-slate-800/80 border border-slate-700/80 p-6 rounded-2xl shadow-card text-center space-y-4">
              <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center mx-auto">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-white">Post Property For Free</h3>
              <p className="text-xs text-slate-400">
                Get your listing verified and connect with thousands of active home seekers.
              </p>
              <Link
                href="/post-property"
                className="inline-flex items-center justify-center space-x-1.5 w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold py-2.5 px-4 rounded-lg text-xs transition-all shadow-sm"
              >
                <span>Post Your Listing Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
