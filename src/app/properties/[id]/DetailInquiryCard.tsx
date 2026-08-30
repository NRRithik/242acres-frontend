'use client';

import React, { useState, FormEvent, ChangeEvent } from 'react';
import {
  ShieldCheck,
  Send,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Property } from '../../../types';
import { inquiryApi } from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';

export default function DetailInquiryCard({ property }: { property: Property }) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    message: `Hi ${property.owner_name || 'Owner'}, I am interested in visiting this property "${property.title}". Please contact me with more information.`,
    preferred_time: 'Tomorrow (Morning 10 AM - 1 PM)',
    website: '',
  });

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      await inquiryApi.create({
        property_id: property.id,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        message: formData.message,
        preferred_time: formData.preferred_time,
        hp_company: formData.website,
      });
      setIsSuccess(true);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit inquiry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-card space-y-5">
      <div className="flex items-center space-x-3 pb-4 border-b border-slate-100">
        <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-base shadow-xs">
          {property.owner_name ? property.owner_name.charAt(0).toUpperCase() : 'O'}
        </div>
        <div>
          <div className="flex items-center space-x-1.5">
            <span className="font-bold text-slate-900 text-sm">
              {property.owner_name || 'Property Owner'}
            </span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-[11px] text-slate-400 capitalize">
            Verified Owner • Zero Brokerage
          </p>
        </div>
      </div>

      {isSuccess ? (
        <div className="py-6 text-center space-y-3">
          <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-slate-900 text-sm">Inquiry Sent to Owner!</h4>
          <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
            The owner will connect with you on {formData.phone || 'your phone'} regarding your visit.
          </p>
          <button
            onClick={() => setIsSuccess(false)}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 underline pt-1"
          >
            Send another message
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Contact Owner for Free Visit
          </h4>

          {errorMsg && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-xs font-semibold text-rose-700 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <input
            type="text"
            name="website"
            value={formData.website}
            onChange={handleChange}
            className="hidden"
            tabIndex={-1}
            autoComplete="off"
          />

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Your Name
            </label>
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Anand Kumar"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-900 focus:ring-1 focus:ring-blue-600 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="anand@example.com"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-900 focus:ring-1 focus:ring-blue-600 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Phone Number
            </label>
            <input
              type="tel"
              name="phone"
              required
              value={formData.phone}
              onChange={handleChange}
              placeholder="+91 9876543210"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-900 focus:ring-1 focus:ring-blue-600 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Preferred Visit Time
            </label>
            <select
              name="preferred_time"
              value={formData.preferred_time}
              onChange={handleChange}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:ring-1 focus:ring-blue-600 focus:outline-none cursor-pointer"
            >
              <option value="Tomorrow (Morning 10 AM - 1 PM)">Tomorrow (Morning 10 AM - 1 PM)</option>
              <option value="Tomorrow (Evening 4 PM - 7 PM)">Tomorrow (Evening 4 PM - 7 PM)</option>
              <option value="This Weekend (10 AM - 1 PM)">This Weekend (10 AM - 1 PM)</option>
              <option value="This Weekend (3 PM - 6 PM)">This Weekend (3 PM - 6 PM)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Message
            </label>
            <textarea
              name="message"
              rows={2}
              required
              value={formData.message}
              onChange={handleChange}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 focus:ring-1 focus:ring-blue-600 focus:outline-none resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg shadow-sm text-xs flex items-center justify-center space-x-1.5 transition-all"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isSubmitting ? 'Sending Request...' : 'Get Owner Contact'}</span>
          </button>
          <p className="text-[10px] text-center text-slate-400">
            🔒 Direct connection with owner • 0% Brokerage
          </p>
        </form>
      )}
    </div>
  );
}
