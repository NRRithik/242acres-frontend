'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Building2,
  Users,
  Eye,
  Trash2,
  Phone,
  Mail,
  Clock,
  PlusCircle,
  ExternalLink,
  ShieldCheck,
  Edit3,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { propertyApi, inquiryApi } from '../../lib/api';
import { Property, Inquiry, PropertyStatus } from '../../types';
import { formatPrice, safeParseArray, getImageUrl } from '../../lib/utils';

export default function DashboardPage() {
  const { user, isAuthenticated, isLoading: isAuthLoading, openAuthModal } = useAuth();

  const [activeTab, setActiveTab] = useState<'listings' | 'leads'>('listings');
  const [myProperties, setMyProperties] = useState<Property[]>([]);
  const [myLeads, setMyLeads] = useState<Inquiry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [updatingPropertyId, setUpdatingPropertyId] = useState<number | null>(null);
  const [deletingPropertyId, setDeletingPropertyId] = useState<number | null>(null);
  const [updatingLeadId, setUpdatingLeadId] = useState<number | null>(null);

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      openAuthModal('login');
      return;
    }

    if (isAuthenticated) {
      loadDashboardData();
    }
  }, [isAuthenticated, isAuthLoading]);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 4000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [propRes, leadRes] = await Promise.all([
        propertyApi.getMyListings(1, 50).catch(() => ({ success: false, data: [] })),
        inquiryApi.getOwnerLeads(1, 50).catch(() => ({ success: false, data: [] })),
      ]);

      if (propRes.success && Array.isArray(propRes.data)) {
        setMyProperties(propRes.data);
      } else {
        setMyProperties([]);
      }

      if (leadRes.success && Array.isArray(leadRes.data)) {
        setMyLeads(leadRes.data);
      } else {
        setMyLeads([]);
      }
    } catch (err) {
      console.error('Error loading dashboard data', err);
      setFeedback({ type: 'error', message: 'Failed to load dashboard data. Please refresh.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (propertyId: number, newStatus: PropertyStatus) => {
    const previousProperties = [...myProperties];
    setMyProperties((prev) =>
      prev.map((p) => (p.id === propertyId ? { ...p, status: newStatus } : p))
    );
    setUpdatingPropertyId(propertyId);

    try {
      const res = await propertyApi.update(propertyId, { status: newStatus });
      if (res.success) {
        setFeedback({
          type: 'success',
          message: `Listing status updated to "${newStatus.replace('_', ' ')}"`,
        });
      } else {
        throw new Error(res.message || 'Status update failed');
      }
    } catch (err: any) {
      setMyProperties(previousProperties);
      setFeedback({
        type: 'error',
        message: err.message || 'Could not update status. Reverted change.',
      });
    } finally {
      setUpdatingPropertyId(null);
    }
  };

  const handleDeleteProperty = async (propertyId: number, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"? This action cannot be undone.`)) {
      return;
    }

    const previousProperties = [...myProperties];
    setDeletingPropertyId(propertyId);

    try {
      const res = await propertyApi.delete(propertyId);
      if (res.success) {
        setMyProperties((prev) => prev.filter((p) => p.id !== propertyId));
        setFeedback({ type: 'success', message: 'Property listing deleted successfully.' });
      } else {
        throw new Error(res.message || 'Failed to delete');
      }
    } catch (err: any) {
      setMyProperties(previousProperties);
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to delete listing. Please try again.',
      });
    } finally {
      setDeletingPropertyId(null);
    }
  };

  const handleLeadStatusChange = async (inquiryId: number, newStatus: 'new' | 'contacted' | 'closed') => {
    const previousLeads = [...myLeads];
    setMyLeads((prev) =>
      prev.map((l) => (l.id === inquiryId ? { ...l, status: newStatus } : l))
    );
    setUpdatingLeadId(inquiryId);

    try {
      const res = await inquiryApi.updateStatus(inquiryId, newStatus);
      if (res.success) {
        setFeedback({ type: 'success', message: `Lead marked as ${newStatus}.` });
      } else {
        throw new Error(res.message || 'Update failed');
      }
    } catch (err: any) {
      setMyLeads(previousLeads);
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to update lead status.',
      });
    } finally {
      setUpdatingLeadId(null);
    }
  };

  if (isAuthLoading || isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-10 h-10 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs font-semibold text-slate-500">Loading your dashboard...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 bg-white rounded-2xl border border-slate-200 text-center space-y-4 shadow-card">
        <ShieldCheck className="w-10 h-10 text-blue-600 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900">Authentication Required</h2>
        <p className="text-xs text-slate-500">
          Please log in to manage your listed properties and view incoming buyer inquiries.
        </p>
        <button
          type="button"
          onClick={() => openAuthModal('login')}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg text-xs"
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border flex items-center justify-between text-xs font-semibold shadow-xs transition-all ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center space-x-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-600 p-0.5 rounded"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Owner & Agent Dashboard
            </h1>
            <span className="bg-blue-50 text-blue-700 text-[10px] font-semibold px-2 py-0.5 rounded uppercase">
              {user?.role || 'Owner'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Welcome back, <span className="font-semibold text-slate-800">{user?.name}</span> ({user?.email})
          </p>
        </div>

        <Link
          href="/post-property"
          className="inline-flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold px-4 py-2 rounded-lg text-xs shadow-sm transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Post New Property</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-card flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              My Active Listings
            </span>
            <span className="text-xl font-bold text-slate-900">{myProperties.length}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-card flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Received Buyer Leads
            </span>
            <span className="text-xl font-bold text-slate-900">{myLeads.length}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-card flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Total Listing Views
            </span>
            <span className="text-xl font-bold text-slate-900">
              {myProperties.reduce((acc, p) => acc + (p.views_count || 0), 0)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex border-b border-slate-200 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab('listings')}
          className={`pb-2.5 px-4 border-b-2 transition-all flex items-center space-x-1.5 ${
            activeTab === 'listings'
              ? 'text-blue-700 border-blue-600 font-bold'
              : 'text-slate-500 border-transparent hover:text-slate-900'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>My Listings ({myProperties.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('leads')}
          className={`pb-2.5 px-4 border-b-2 transition-all flex items-center space-x-1.5 ${
            activeTab === 'leads'
              ? 'text-blue-700 border-blue-600 font-bold'
              : 'text-slate-500 border-transparent hover:text-slate-900'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Received Leads ({myLeads.length})</span>
        </button>
      </div>

      {activeTab === 'listings' && (
        <div className="space-y-3">
          {myProperties.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-3 shadow-card">
              <Building2 className="w-10 h-10 text-slate-400 mx-auto" />
              <h3 className="text-base font-bold text-slate-900">No properties listed yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Post your first property listing for free and start receiving inquiries from genuine buyers.
              </p>
              <Link
                href="/post-property"
                className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg text-xs"
              >
                Post a Property Now
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {myProperties.map((property) => {
                const images = safeParseArray(property.images);
                const thumb = getImageUrl(images[0]);
                const isDeleting = deletingPropertyId === property.id;
                const isUpdating = updatingPropertyId === property.id;

                const formattedDate = property.created_at
                  ? new Date(property.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })
                  : 'Recent';

                return (
                  <div
                    key={property.id}
                    className={`bg-white rounded-xl border border-slate-200 p-4 shadow-card flex flex-col md:flex-row md:items-center md:justify-between gap-3 hover:border-slate-300 transition-colors ${
                      isDeleting ? 'opacity-50 pointer-events-none' : ''
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-14 h-14 rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-100">
                        <img
                          src={thumb}
                          alt={property.title}
                          className="w-full h-full object-cover"
                          onError={(e: any) => {
                            e.target.onerror = null;
                            e.target.src = thumb;
                          }}
                        />
                      </div>

                      <div className="space-y-0.5">
                        <div className="flex items-center space-x-2">
                          <Link
                            href={`/properties/${property.slug || property.id}`}
                            className="text-sm font-bold text-slate-900 hover:text-blue-600 transition-colors line-clamp-1"
                          >
                            {property.title}
                          </Link>
                          <span
                            className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${
                              property.status === 'available'
                                ? 'bg-emerald-100 text-emerald-800'
                                : property.status === 'under_offer'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {property.status?.replace('_', ' ') || 'available'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {property.locality || ''}{property.locality && property.city ? ', ' : ''}{property.city || ''} •{' '}
                          {property.bedrooms > 0 ? `${property.bedrooms} BHK` : 'Plot'} •{' '}
                          {formatPrice(property.price, property.listing_type)}
                        </p>
                        <div className="flex items-center space-x-2 text-[11px] text-slate-400 pt-0.5">
                          <span className="flex items-center space-x-1">
                            <Eye className="w-3 h-3" />
                            <span>{property.views_count || 0} views</span>
                          </span>
                          <span>•</span>
                          <span>Created {formattedDate}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 self-end md:self-center">
                      <div className="relative">
                        <select
                          value={property.status || 'available'}
                          disabled={isUpdating}
                          onChange={(e) => handleStatusChange(property.id, e.target.value as PropertyStatus)}
                          className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-50"
                        >
                          <option value="available">Available</option>
                          <option value="under_offer">Under Offer</option>
                          <option value="sold">Sold</option>
                          <option value="rented">Rented</option>
                        </select>
                        {isUpdating && (
                          <Loader2 className="w-3 h-3 animate-spin text-blue-600 absolute right-2 top-2 pointer-events-none" />
                        )}
                      </div>

                      <Link
                        href={`/properties/${property.id}/edit`}
                        className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-semibold flex items-center space-x-1 transition-colors"
                        title="Edit property listing"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Edit</span>
                      </Link>

                      <Link
                        href={`/properties/${property.slug || property.id}`}
                        target="_blank"
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center space-x-1"
                        title="View live listing"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>

                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => handleDeleteProperty(property.id, property.title)}
                        className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs transition-colors disabled:opacity-50"
                        title="Delete listing"
                      >
                        {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'leads' && (
        <div className="space-y-3">
          {myLeads.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-3 shadow-card">
              <Users className="w-10 h-10 text-slate-400 mx-auto" />
              <h3 className="text-base font-bold text-slate-900">No leads received yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                When buyers or tenants submit inquiries on your property listings, their contact details and visit requests will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {myLeads.map((lead) => {
                const isUpdating = updatingLeadId === lead.id;

                return (
                  <div
                    key={lead.id}
                    className="bg-white rounded-xl border border-slate-200 p-4 shadow-card space-y-2.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-2 border-b border-slate-100">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-900 text-sm">{lead.name || 'Anonymous User'}</span>
                          <span
                            className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${
                              lead.status === 'new'
                                ? 'bg-blue-100 text-blue-800'
                                : lead.status === 'contacted'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {lead.status}
                          </span>
                        </div>
                        <p className="text-xs text-blue-700 font-medium mt-0.5">
                          Inquired for: {lead.property_title || 'Property'} ({lead.property_locality || ''}, {lead.property_city || ''})
                        </p>
                      </div>

                      <div className="flex items-center space-x-1.5">
                        <span className="text-xs text-slate-400">Status:</span>
                        <select
                          value={lead.status}
                          disabled={isUpdating}
                          onChange={(e) => handleLeadStatusChange(lead.id, e.target.value as 'new' | 'contacted' | 'closed')}
                          className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-50"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="closed">Closed</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-600">
                      <div className="flex items-center space-x-1.5 font-medium">
                        <Phone className="w-3.5 h-3.5 text-blue-600" />
                        <a href={`tel:${lead.phone}`} className="hover:underline text-slate-900">
                          {lead.phone || 'No phone'}
                        </a>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <Mail className="w-3.5 h-3.5 text-blue-600" />
                        <a href={`mailto:${lead.email}`} className="hover:underline truncate">
                          {lead.email || 'No email'}
                        </a>
                      </div>
                      <div className="flex items-center space-x-1.5 text-slate-500">
                        <Clock className="w-3.5 h-3.5 text-blue-600" />
                        <span>{lead.preferred_time || 'Anytime'}</span>
                      </div>
                    </div>

                    {lead.message && (
                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-xs text-slate-700">
                        <p className="italic">&ldquo;{lead.message}&rdquo;</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
