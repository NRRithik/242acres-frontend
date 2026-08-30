'use client';

import React, { useState, ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  Image as ImageIcon,
  CheckCircle2,
  Trash2,
  ShieldCheck,
  XCircle,
  Plus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { propertyApi } from '../../lib/api';
import { PropertyType, ListingType, FurnishingType } from '../../types';

const CITIES = ['Bangalore', 'Mumbai', 'Gurugram', 'Hyderabad', 'Pune', 'Chennai'];

const PROPERTY_TYPES = [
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

export default function PostPropertyPage() {
  const router = useRouter();
  const { isAuthenticated, openAuthModal } = useAuth();

  const [step, setStep] = useState<number>(1);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    property_type: 'apartment' as PropertyType,
    listing_type: 'sell' as ListingType,
    price: '' as string | number,
    area_sqft: '' as string | number,
    bedrooms: 2,
    bathrooms: 2,
    balconies: 1,
    furnishing: 'semi-furnished' as FurnishingType,
    parking: 1,
    floor_number: 3,
    total_floors: 14,
    address: '',
    locality: '',
    city: 'Bangalore',
    state: 'Karnataka',
    pincode: '',
    amenities: ['24x7 Security', 'Power Backup', 'Covered Parking'] as string[],
  });

  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorList, setErrorList] = useState<string[]>([]);
  const [generalError, setGeneralError] = useState<string>('');

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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

    setImageFiles((prev) => [...prev, ...files]);
    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setImagePreviews((prev) => [...prev, ...newPreviews]);
  };

  const removeImage = (index: number) => {
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const validateClientForm = () => {
    const errors: string[] = [];
    if (!formData.title || formData.title.trim().length < 5) {
      errors.push('Title must be at least 5 characters long (e.g. 3 BHK Luxury Apartment in Indiranagar).');
    }
    if (!formData.address || formData.address.trim().length < 3) {
      errors.push('Address / Project Name is required (at least 3 characters).');
    }
    if (!formData.locality || formData.locality.trim().length < 2) {
      errors.push('Locality is required (e.g. Indiranagar, Whitefield).');
    }
    if (!formData.pincode || formData.pincode.trim().length < 4) {
      errors.push('Pincode is required (at least 4 digits).');
    }
    if (!formData.price || Number(formData.price) <= 0) {
      errors.push('Please enter a valid Price greater than 0.');
    }
    if (!formData.area_sqft || Number(formData.area_sqft) <= 0) {
      errors.push('Please enter a valid Carpet Area in sq.ft greater than 0.');
    }
    if (!formData.description || formData.description.trim().length < 15) {
      errors.push(`Description must be at least 15 characters long.`);
    }
    return errors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }

    setErrorList([]);
    setGeneralError('');

    const clientErrors = validateClientForm();
    if (clientErrors.length > 0) {
      setErrorList(clientErrors);
      if (!formData.title || !formData.locality || !formData.address || !formData.pincode) {
        setStep(1);
      } else if (!formData.price || !formData.area_sqft || formData.description.trim().length < 15) {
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

      imageFiles.forEach((file) => {
        data.append('images', file);
      });

      const res = await propertyApi.create(data);
      if (res.success && res.data) {
        router.push(`/properties/${res.data.slug || res.data.id}`);
      }
    } catch (err: any) {
      if (err.data && Array.isArray(err.data.errors) && err.data.errors.length > 0) {
        const specificErrors = err.data.errors.map((e: any) => e.message);
        setErrorList(specificErrors);
      } else if (err.message && err.message !== 'Validation failed') {
        setGeneralError(err.message);
      } else {
        setGeneralError('Please review and complete the required fields below.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="text-center max-w-xl mx-auto mb-8 space-y-1.5">
        <div className="inline-flex items-center space-x-1.5 bg-emerald-50 text-emerald-700 font-semibold px-3 py-1 rounded-full text-xs border border-emerald-200">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>100% Free Property Listing • Zero Brokerage</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Post Your Property on 242acres
        </h1>
        <p className="text-xs text-slate-500">
          Reach verified buyers and genuine tenants across India in 3 simple steps.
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
            onClick={() => setStep(s.num)}
            className={`py-2.5 rounded-xl transition-all border ${
              step === s.num
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs font-bold'
                : step > s.num
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-white text-slate-400 border-slate-200'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {(errorList.length > 0 || generalError) && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 space-y-2 shadow-xs">
          <div className="flex items-center space-x-2 font-bold text-xs text-rose-900">
            <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>Please correct the following:</span>
          </div>
          {generalError && <p className="text-xs font-medium text-rose-700">{generalError}</p>}
          {errorList.length > 0 && (
            <ul className="list-disc list-inside space-y-0.5 text-xs font-medium text-rose-700 pl-1">
              {errorList.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-card space-y-6">
        {step === 1 && (
          <div className="space-y-5">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider pb-3 border-b border-slate-100">
              Basic Property Information & Location
            </h3>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Listing Purpose
              </label>
              <div className="grid grid-cols-2 gap-2 max-w-xs">
                {[
                  { id: 'sell', label: 'For Sale' },
                  { id: 'rent', label: 'For Rent' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, listing_type: item.id as ListingType })}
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
                    onClick={() => setFormData({ ...formData, property_type: t.id as PropertyType })}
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
                placeholder="e.g. 3 BHK Ultra Luxury High-Rise Apartment in Indiranagar"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:ring-1 focus:ring-blue-600 focus:outline-none"
              />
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
                  placeholder="e.g. Indiranagar, Bandra West, Hitec City"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                />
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
                  placeholder="Tower A, Prestige Palms, 100ft Road"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  Pincode <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="pincode"
                  required
                  value={formData.pincode}
                  onChange={handleChange}
                  placeholder="560038"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end pt-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2 rounded-lg text-xs transition-colors shadow-xs"
              >
                Continue to Specs & Pricing →
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider pb-3 border-b border-slate-100">
              Pricing, Area & Key Specs
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  {formData.listing_type === 'rent' ? 'Monthly Rent (INR)' : 'Total Price (INR)'}{' '}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  name="price"
                  required
                  value={formData.price}
                  onChange={handleChange}
                  placeholder={formData.listing_type === 'rent' ? '45000' : '9500000'}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-900 font-bold focus:ring-1 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  Carpet Area (sq.ft) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  name="area_sqft"
                  required
                  value={formData.area_sqft}
                  onChange={handleChange}
                  placeholder="1450"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-900 font-bold focus:ring-1 focus:ring-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  Bedrooms (BHK)
                </label>
                <select
                  name="bedrooms"
                  value={formData.bedrooms}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-900 focus:outline-none"
                >
                  {[0, 1, 2, 3, 4, 5].map((b) => (
                    <option key={b} value={b}>
                      {b === 0 ? '0 (Plot/Shop)' : `${b} BHK`}
                    </option>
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
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-900 focus:outline-none"
                >
                  {[1, 2, 3, 4, 5].map((b) => (
                    <option key={b} value={b}>{b} Baths</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  Furnishing
                </label>
                <select
                  name="furnishing"
                  value={formData.furnishing}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-900 focus:outline-none"
                >
                  <option value="unfurnished">Unfurnished</option>
                  <option value="semi-furnished">Semi-Furnished</option>
                  <option value="fully-furnished">Fully-Furnished</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Detailed Description <span className="text-rose-500">*</span>{' '}
                <span className="text-[10px] text-slate-400 font-normal">(min. 15 characters)</span>
              </label>
              <textarea
                name="description"
                rows={4}
                required
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe key advantages, nearby metro stations/landmarks, ventilation, and community features..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-900 focus:ring-1 focus:ring-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex justify-between pt-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-5 py-2 rounded-lg text-xs transition-colors"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2 rounded-lg text-xs transition-colors shadow-xs"
              >
                Continue to Photos & Amenities →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider pb-3 border-b border-slate-100">
              Photos & Society Amenities
            </h3>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Select Available Amenities
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {AMENITIES_LIST.map((amenity) => {
                  const isChecked = formData.amenities.includes(amenity);
                  return (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => toggleAmenity(amenity)}
                      className={`p-2.5 rounded-lg text-xs font-medium flex items-center space-x-2 transition-all text-left ${
                        isChecked
                          ? 'bg-blue-50 border border-blue-200 text-blue-700'
                          : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isChecked ? 'text-blue-600' : 'text-slate-300'
                        }`}
                      />
                      <span>{amenity}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Upload Property Photos (Optional)
              </label>

              <label className="border border-dashed border-slate-300 hover:border-blue-600 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer bg-slate-50/50 hover:bg-blue-50/30 transition-colors">
                <ImageIcon className="w-8 h-8 text-blue-600 mb-1.5" />
                <span className="text-xs font-semibold text-slate-800">
                  Click to select photos or drag & drop
                </span>
                <span className="text-[11px] text-slate-400 mt-0.5">
                  Supports JPG, PNG, WEBP up to 5MB each (High-res curated photos will be auto-assigned if omitted)
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 pt-2">
                  {imagePreviews.map((src, i) => (
                    <div key={i} className="relative h-20 rounded-lg overflow-hidden group">
                      <img src={src} alt="Upload preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        className="absolute top-1 right-1 bg-black/70 hover:bg-rose-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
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
                <Plus className="w-4 h-4" />
                <span>{isSubmitting ? 'Publishing Listing...' : 'Publish Property Listing Free'}</span>
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
