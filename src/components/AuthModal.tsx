'use client';

import React, { useState, useEffect, FormEvent } from 'react';
import {
  X,
  Lock,
  Mail,
  User as UserIcon,
  Phone,
  AlertCircle,
  Building2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal() {
  const { authModal, closeAuthModal, login, register } = useAuth();
  const [tab, setTab] = useState<'login' | 'register'>(authModal.initialTab || 'login');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'user' | 'owner' | 'agent'>('user');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setTab(authModal.initialTab || 'login');
    setErrorMsg('');
    setShowPassword(false);
  }, [authModal]);

  if (!authModal.isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    if (tab === 'login') {
      const res = await login({ email, password });
      if (!res.success) {
        setErrorMsg(res.message || 'Login failed');
      }
    } else {
      const res = await register({ name, email, password, phone, role });
      if (!res.success) {
        setErrorMsg(res.message || 'Registration failed');
      }
    }
    setIsSubmitting(false);
  };

  const handleQuickLogin = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Password123!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-dropdown max-w-md w-full overflow-hidden border border-slate-200">
        <div className="bg-slate-900 text-white p-5 relative">
          <button
            onClick={closeAuthModal}
            className="absolute top-4 right-4 w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center space-x-2 mb-1.5">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white">
              <Building2 className="w-4 h-4" />
            </div>
            <span className="text-lg font-bold">
              242<span className="text-blue-400">acres</span>
            </span>
          </div>
          <h3 className="text-lg font-bold">
            {tab === 'login' ? 'Sign In to Your Account' : 'Create a Free Account'}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {tab === 'login'
              ? 'Access saved listings, inquiries, and owner management tools.'
              : 'Connect directly with genuine property owners & verified buyers.'}
          </p>
        </div>

        <div className="flex border-b border-slate-200 bg-slate-50/50 text-xs font-semibold">
          <button
            onClick={() => {
              setTab('login');
              setErrorMsg('');
            }}
            className={`flex-1 py-2.5 transition-all border-b-2 ${
              tab === 'login'
                ? 'text-blue-700 border-blue-600 bg-white font-bold'
                : 'text-slate-500 border-transparent hover:text-slate-900'
            }`}
          >
            Log In
          </button>
          <button
            onClick={() => {
              setTab('register');
              setErrorMsg('');
            }}
            className={`flex-1 py-2.5 transition-all border-b-2 ${
              tab === 'register'
                ? 'text-blue-700 border-blue-600 bg-white font-bold'
                : 'text-slate-500 border-transparent hover:text-slate-900'
            }`}
          >
            Sign Up
          </button>
        </div>

        <div className="p-5">
          {errorMsg && (
            <div className="mb-3.5 p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs font-semibold text-rose-700 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            {tab === 'register' && (
              <>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center space-x-1">
                    <UserIcon className="w-3.5 h-3.5 text-blue-600" />
                    <span>Full Name</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Anand Kumar"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                    I am a
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'user', label: 'Buyer / Tenant' },
                      { id: 'owner', label: 'Owner' },
                      { id: 'agent', label: 'Agent' },
                    ].map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setRole(r.id as any)}
                        className={`py-1.5 rounded-lg text-xs font-semibold transition-all ${
                          role === r.id
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center space-x-1">
                    <Phone className="w-3.5 h-3.5 text-blue-600" />
                    <span>Phone Number</span>
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </>
            )}

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center space-x-1">
                <Mail className="w-3.5 h-3.5 text-blue-600" />
                <span>Email Address</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:ring-1 focus:ring-blue-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center space-x-1">
                <Lock className="w-3.5 h-3.5 text-blue-600" />
                <span>Password</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-3 pr-9 py-2 text-xs text-slate-900 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg text-xs shadow-sm transition-all mt-4"
            >
              {isSubmitting
                ? 'Please wait...'
                : tab === 'login'
                ? 'Sign In to 242acres'
                : 'Create Free Account'}
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-slate-100">
            <span className="text-[11px] font-semibold text-slate-400 block mb-2 text-center uppercase tracking-wider">
              Quick One-Click Demo Logins
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => handleQuickLogin('anand.owner@example.com')}
                className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 rounded text-[11px] font-semibold border border-blue-200 text-center transition-colors truncate"
              >
                Owner Demo
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('rahul.buyer@example.com')}
                className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded text-[11px] font-semibold border border-emerald-200 text-center transition-colors truncate"
              >
                Buyer Demo
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('priya.agent@example.com')}
                className="p-1.5 bg-purple-50 hover:bg-purple-100 text-purple-800 rounded text-[11px] font-semibold border border-purple-200 text-center transition-colors truncate"
              >
                Agent Demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
