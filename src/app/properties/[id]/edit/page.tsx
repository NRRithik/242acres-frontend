'use client';

import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Image as ImageIcon,
  CheckCircle2,
  Trash2,
  ArrowLeft,
  Loader2,
  AlertCircle,
  Save,
} from 'lucide-react';
import { useAuth } from '../../../../context/AuthContext';
import { propertyApi } from '../../../../lib/api';
import { PropertyType, ListingType, PropertyStatus, PropertyFormData } from '../../../../types';
import { safeParseArray, getImageUrl, safeNumber } from '../../../../lib/utils';

const CITIES = ['Bangalore', 'Mumbai', 'Gurugram', 'Hyderabad', 'Pune', 'Chennai'];

const PROPERTY_TYPES: Array<{ id: PropertyType; label: string }> = [
  { id: 'apartment', label: 'Apartment / Flat' },
  { id: 'villa', label: 'Independent Villa' },
  { id: 'independent_house', label: 'Builder Floor' },
  { id: 'plot', label: 'Plot / Land' },
  { id: 'commercial', label: 'Commercial Space' },
];

const AMENITIES_LIST = [
  'Swimming Pool',
  'Clubhouse',
  '24x7 Security',
  'Power Backup',
  'Gymnasium',
  "Children's Play Area",
  'Intercom Facility',
  'EV Charging Station',
  'Landscaped Garden',
  'Covered Parking',
  'High-Speed Elevators',
  'Rooftop Lounge',
];

const INITIAL_EDIT_FORM_DATA: PropertyFormData = {
  title: '',
  description: '',
  property_type: 'apartment',
  listing_type: 'sell',
  price: '',
  area_sqft: '',
  bedrooms: 2,
  bathrooms: 2,
  balconies: 1,
  furnishing: 'semi-furnished',
  parking: 1,
  floor_number: 0,
  total_floors: 1,
  address: '',
  locality: '',
  city: 'Bangalore',
  state: 'Karnataka',
  pincode: '',
  amenities: [],
  status: 'available',
};

export default function EditPropertyPage() {
  const router = useRouter();
  const params = useParams();
  const { isAuthenticated, openAuthModal } = useAuth();

  const [isLoadingProperty, setIsLoadingProperty] = useState<boolean>(true);
  const [step, setStep] = useState<number>(1);
  const [formData, setFormData] = useState<PropertyFormData>(INITIAL_EDIT_FORM_DATA);

  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [newImageFiles, setNewImageFiles] = useState<File[]>([]);
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string>('');

  const propertyId = params?.id as string;

  useEffect(() => {
    if (!propertyId) return;

    const fetchProperty = async () => {
      setIsLoadingProperty(true);
      try {
        const res = await propertyApi.getById(propertyId);
        if (res.success && res.data) {
          const prop = res.data;

          const parsedImgs = safeParseArray(prop.images);
          const parsedAmenities = safeParseArray(prop.amenities);

          setFormData({
            title: prop.title || '',
            description: prop.description || '',
            property_type: prop.property_type || 'apartment',
            listing_type: prop.listing_type || 'sell',
            price: prop.price !== undefined && prop.price !== null ? String(prop.price) : '',
            area_sqft: prop.area_sqft !== undefined && prop.area_sqft !== null ? String(prop.area_sqft) : '',
            bedrooms: safeNumber(prop.bedrooms, 0),
            bathrooms: safeNumber(prop.bathrooms, 1),
            balconies: safeNumber(prop.balconies, 0),
            furnishing: prop.furnishing || 'unfurnished',
            parking: safeNumber(prop.parking, 0),
            floor_number: safeNumber(prop.floor_number, 0),
            total_floors: safeNumber(prop.total_floors, 1),
            address: prop.address || '',
            locality: prop.locality || '',
            city: prop.city || 'Bangalore',
            state: prop.state || 'Karnataka',
            pincode: prop.pincode || '',
            amenities: parsedAmenities,
            status: prop.status || 'available',
          });

          setExistingImages(parsedImgs);
        } else {
          setGeneralError('Property listing not found or could not be loaded.');
        }
      } catch (err: any) {
        setGeneralError('Failed to load property details: ' + (err.message || ''));
      } finally {
        setIsLoadingProperty(false);
      }
    };

    fetchProperty();
  }, [propertyId]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  const handleNumberChange = (name: keyof PropertyFormData, val: number) => {
    setFormData((prev) => ({ ...prev, [name]: Math.max(0, val) }));
  };

  const toggleAmenity = (amenity: string) => {
    setFormData((prev) => {
      const exists = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((a) => a !== amenity)
          : [...prev.amenities, amenity],
      };
    });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setNewImageFiles((prev) => [...prev, ...files]);
    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setNewImagePreviews((prev) => [...prev, ...newPreviews]);
  };

  const removeExistingImage = (index: number) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeNewImage = (index: number) => {
    if (newImagePreviews[index]) {
      URL.revokeObjectURL(newImagePreviews[index]);
    }
    setNewImageFiles((prev) => prev.filter((_, i) => i !== index));
    setNewImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const validateStep = (currentStep: number): boolean => {
    const errors: Record<string, string> = {};

    if (currentStep === 1 || currentStep === 0) {
      if (!formData.title || formData.title.trim().length < 5) {
        errors.title = 'Title must be at least 5 characters long.';
      }
      if (!formData.locality || formData.locality.trim().length < 2) {
        errors.locality = 'Locality is required.';
      }
      if (!formData.address || formData.address.trim().length < 3) {
        errors.address = 'Full address or project name is required.';
      }
      if (!formData.pincode || formData.pincode.trim().length < 4) {
        errors.pincode = 'Valid pincode is required.';
      }
    }

    if (currentStep === 2 || currentStep === 0) {
      const priceNum = Number(formData.price);
      if (!formData.price || isNaN(priceNum) || priceNum <= 0) {
        errors.price = 'Please enter a valid price greater than 0.';
      }
      const areaNum = Number(formData.area_sqft);
      if (!formData.area_sqft || isNaN(areaNum) || areaNum <= 0) {
        errors.area_sqft = 'Please enter a valid area in sq.ft greater than 0.';
      }
      if (!formData.description || formData.description.trim().length < 15) {
        errors.description = 'Description must be at least 15 characters long.';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const goToNextStep = () => {
    if (validateStep(step)) {
      setStep((prev) => Math.min(prev + 1, 3));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }

    setGeneralError('');
    if (!validateStep(0)) {
      setGeneralError('Please fix the highlighted fields before saving.');
      if (fieldErrors.title || fieldErrors.locality || fieldErrors.address || fieldErrors.pincode) {
        setStep(1);
      } else if (fieldErrors.price || fieldErrors.area_sqft || fieldErrors.description) {
        setStep(2);
      }
      return;
    }

    setIsSubmitting(true);

    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (key === 'amenities') {
          data.append(key, JSON.stringify(value));
        } else {
          data.append(key, String(value));
        }
      });

      data.append('images', JSON.stringify(existingImages));

      newImageFiles.forEach((file) => {
        data.append('images', file);
      });

      const res = await propertyApi.update(propertyId, data);
      if (res.success) {
        router.push(`/properties/${res.data?.slug || propertyId}`);
      } else {
        throw new Error(res.message || 'Failed to update property');
      }
    } catch (err: any) {
      if (err.data?.errors && Array.isArray(err.data.errors)) {
        const backendErrors: Record<string, string> = {};
        err.data.errors.forEach((e: any) => {
          if (e.field) backendErrors[e.field] = e.message;
        });
        setFieldErrors(backendErrors);
        setGeneralError('Please correct the validation errors marked below.');
      } else {
        setGeneralError(err.message || 'Failed to save changes. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingProperty) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="w-10 h-10 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs font-semibold text-slate-500">Loading property details...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/dashboard"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
        <span className="text-xs font-medium text-slate-400">Editing Listing #{propertyId}</span>
      </div>

      <div className="text-center max-w-xl mx-auto mb-8 space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Edit Property Listing
        </h1>
        <p className="text-xs text-slate-500">
          Update pricing, details, photos, or availability status for this listing.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-8 text-center text-xs font-semibold">
        {[
          { num: 1, label: '1. Basic & Location' },
          { num: 2, label: '2. Specs & Pricing' },
          { num: 3, label: '3. Photos & Amenities' },
        ].map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => {
              if (s.num < step || validateStep(step)) {
                setStep(s.num);
              }
            }}
            className={`py-2.5 rounded-xl transition-all border ${
              step === s.num
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs font-bold'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {generalError && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 space-y-1 shadow-xs flex items-start space-x-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span className="text-xs font-medium">{generalError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-card space-y-6">
        {step === 1 && (
          <div className="space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Basic & Location</h3>
              <div className="flex items-center space-x-2">
                <label className="text-xs font-semibold text-slate-500">Status:</label>
                <select
                  name="status"
                  value={formData.status || 'available'}
                  onChange={handleChange}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-800 focus:outline-none"
                >
                  <option value="available">Available</option>
                  <option value="under_offer">Under Offer</option>
                  <option value="sold">Sold</option>
                  <option value="rented">Rented</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Purpose
              </label>
              <div className="grid grid-cols-2 gap-2 max-w-xs">
                {[
                  { id: 'sell', label: 'For Sale' },
                  { id: 'rent', label: 'For Rent' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, listing_type: item.id as ListingType }))}
                    className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                      formData.listing_type === item.id
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Property Type
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {PROPERTY_TYPES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, property_type: t.id }))}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all text-left ${
                      formData.property_type === t.id
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Listing Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. 3 BHK Luxury Apartment in Indiranagar"
                className={`w-full bg-slate-50 border rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:outline-none ${
                  fieldErrors.title
                    ? 'border-rose-400 focus:ring-1 focus:ring-rose-500 bg-rose-50/30'
                    : 'border-slate-200 focus:ring-1 focus:ring-blue-600'
                }`}
              />
              {fieldErrors.title && (
                <p className="text-[11px] text-rose-600 font-medium">{fieldErrors.title}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  City <span className="text-rose-500">*</span>
                </label>
                <select
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  Locality / Suburb <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="locality"
                  required
                  value={formData.locality}
                  onChange={handleChange}
                  placeholder="e.g. Indiranagar, Whitefield"
                  className={`w-full bg-slate-50 border rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:outline-none ${
                    fieldErrors.locality
                      ? 'border-rose-400 focus:ring-1 focus:ring-rose-500 bg-rose-50/30'
                      : 'border-slate-200 focus:ring-1 focus:ring-blue-600'
                  }`}
                />
                {fieldErrors.locality && (
                  <p className="text-[11px] text-rose-600 font-medium">{fieldErrors.locality}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  Full Address / Project Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="address"
                  required
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Prestige Palms, 100ft Road"
                  className={`w-full bg-slate-50 border rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:outline-none ${
                    fieldErrors.address
                      ? 'border-rose-400 focus:ring-1 focus:ring-rose-500 bg-rose-50/30'
                      : 'border-slate-200 focus:ring-1 focus:ring-blue-600'
                  }`}
                />
                {fieldErrors.address && (
                  <p className="text-[11px] text-rose-600 font-medium">{fieldErrors.address}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  Pincode <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="pincode"
                  required
                  maxLength={6}
                  value={formData.pincode}
                  onChange={handleChange}
                  placeholder="560038"
                  className={`w-full bg-slate-50 border rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:outline-none ${
                    fieldErrors.pincode
                      ? 'border-rose-400 focus:ring-1 focus:ring-rose-500 bg-rose-50/30'
                      : 'border-slate-200 focus:ring-1 focus:ring-blue-600'
                  }`}
                />
                {fieldErrors.pincode && (
                  <p className="text-[11px] text-rose-600 font-medium">{fieldErrors.pincode}</p>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={goToNextStep}
                className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold px-6 py-2 rounded-lg text-xs transition-colors shadow-xs"
              >
                Continue to Specifications →
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider pb-3 border-b border-slate-100">
              Specifications & Pricing
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  {formData.listing_type === 'rent' ? 'Monthly Rent (₹)' : 'Total Price (₹)'}{' '}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  name="price"
                  required
                  min="1"
                  value={formData.price}
                  onChange={handleChange}
                  className={`w-full bg-slate-50 border rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:outline-none ${
                    fieldErrors.price
                      ? 'border-rose-400 focus:ring-1 focus:ring-rose-500 bg-rose-50/30'
                      : 'border-slate-200 focus:ring-1 focus:ring-blue-600'
                  }`}
                />
                {fieldErrors.price && (
                  <p className="text-[11px] text-rose-600 font-medium">{fieldErrors.price}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  Carpet Area (sq.ft) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  name="area_sqft"
                  required
                  min="1"
                  value={formData.area_sqft}
                  onChange={handleChange}
                  className={`w-full bg-slate-50 border rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:outline-none ${
                    fieldErrors.area_sqft
                      ? 'border-rose-400 focus:ring-1 focus:ring-rose-500 bg-rose-50/30'
                      : 'border-slate-200 focus:ring-1 focus:ring-blue-600'
                  }`}
                />
                {fieldErrors.area_sqft && (
                  <p className="text-[11px] text-rose-600 font-medium">{fieldErrors.area_sqft}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  Bedrooms
                </label>
                <select
                  name="bedrooms"
                  value={formData.bedrooms}
                  onChange={(e) => handleNumberChange('bedrooms', parseInt(e.target.value, 10))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                >
                  {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>{n === 0 ? '0 (Studio/Plot)' : `${n} BHK`}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  Bathrooms
                </label>
                <select
                  name="bathrooms"
                  value={formData.bathrooms}
                  onChange={(e) => handleNumberChange('bathrooms', parseInt(e.target.value, 10))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>{n} Bath</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  Balconies
                </label>
                <select
                  name="balconies"
                  value={formData.balconies}
                  onChange={(e) => handleNumberChange('balconies', parseInt(e.target.value, 10))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                >
                  {[0, 1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>{n} Balcony</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  Parking
                </label>
                <select
                  name="parking"
                  value={formData.parking}
                  onChange={(e) => handleNumberChange('parking', parseInt(e.target.value, 10))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                >
                  {[0, 1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>{n} Covered</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  Furnishing
                </label>
                <select
                  name="furnishing"
                  value={formData.furnishing}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                >
                  <option value="unfurnished">Unfurnished</option>
                  <option value="semi-furnished">Semi-Furnished</option>
                  <option value="fully-furnished">Fully Furnished</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  Floor No.
                </label>
                <input
                  type="number"
                  name="floor_number"
                  min="0"
                  value={formData.floor_number}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  Total Floors
                </label>
                <input
                  type="number"
                  name="total_floors"
                  min="1"
                  value={formData.total_floors}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Detailed Property Description <span className="text-rose-500">*</span>
              </label>
              <textarea
                name="description"
                rows={4}
                required
                value={formData.description}
                onChange={handleChange}
                placeholder="Highlight key features, floor plan perks, proximity to metro, schools, tech parks (min 15 characters)..."
                className={`w-full bg-slate-50 border rounded-lg p-3 text-xs text-slate-900 focus:outline-none resize-none ${
                  fieldErrors.description
                    ? 'border-rose-400 focus:ring-1 focus:ring-rose-500 bg-rose-50/30'
                    : 'border-slate-200 focus:ring-1 focus:ring-blue-600'
                }`}
              />
              {fieldErrors.description && (
                <p className="text-[11px] text-rose-600 font-medium">{fieldErrors.description}</p>
              )}
            </div>

            <div className="flex justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-5 py-2 rounded-lg text-xs transition-colors"
              >
                ← Back
              </button>

              <button
                type="button"
                onClick={goToNextStep}
                className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold px-6 py-2 rounded-lg text-xs transition-colors shadow-xs"
              >
                Continue to Photos & Amenities →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider pb-3 border-b border-slate-100">
              Amenities & Photos
            </h3>

            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Society & Flat Amenities
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {AMENITIES_LIST.map((amenity) => {
                  const isChecked = formData.amenities.includes(amenity);
                  return (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => toggleAmenity(amenity)}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-all text-left ${
                        isChecked
                          ? 'bg-blue-50 border border-blue-200 text-blue-900'
                          : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          isChecked ? 'text-blue-600' : 'text-slate-300'
                        }`}
                      />
                      <span>{amenity}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4">
              {existingImages.length > 0 && (
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                    Existing Photos ({existingImages.length})
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                    {existingImages.map((src, i) => (
                      <div key={i} className="relative h-20 rounded-lg overflow-hidden group border border-slate-200">
                        <img
                          src={getImageUrl(src)}
                          alt="Existing property photo"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeExistingImage(i)}
                          className="absolute top-1 right-1 bg-black/70 hover:bg-rose-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Remove photo"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  Add More Photos
                </label>

                <label className="border border-dashed border-slate-300 hover:border-blue-600 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer bg-slate-50/50 hover:bg-blue-50/30 transition-colors">
                  <ImageIcon className="w-8 h-8 text-blue-600 mb-1.5" />
                  <span className="text-xs font-semibold text-slate-800">
                    Click to upload additional photos
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {newImagePreviews.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 pt-2">
                    {newImagePreviews.map((src, i) => (
                      <div key={i} className="relative h-20 rounded-lg overflow-hidden group border border-slate-200">
                        <img src={src} alt="New upload preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeNewImage(i)}
                          className="absolute top-1 right-1 bg-black/70 hover:bg-rose-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Remove photo"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-5 py-2 rounded-lg text-xs transition-colors"
              >
                ← Back
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 text-white font-semibold px-6 py-2.5 rounded-lg shadow-sm text-xs flex items-center space-x-1.5 transition-all"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving Changes...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save & Update Listing</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
