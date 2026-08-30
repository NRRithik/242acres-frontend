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
        {/* Header */}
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

        {/* Tab Switcher */}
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

        {/* Form Body */}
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
                {/* Full Name */}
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
                    placeholder="e.g. Vikramaditya Singh"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                  />
                </div>

                {/* Role Selector */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                    I am a
                  </label>
                  <div className="grid grid-cols-3 gap-1 p-0.5 bg-slate-100 rounded-lg text-xs font-semibold">
                    {[
                      { id: 'user', label: 'Buyer' },
                      { id: 'owner', label: 'Owner' },
                      { id: 'agent', label: 'Agent' },
                    ].map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setRole(r.id as 'user' | 'owner' | 'agent')}
                        className={`py-1.5 rounded-md transition-all ${
                          role === r.id
                            ? 'bg-white text-slate-900 shadow-xs font-bold'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Phone */}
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

            {/* Email */}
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
                placeholder="name@email.com"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:ring-1 focus:ring-blue-600 focus:outline-none"
              />
            </div>

            {/* Password with Eye Toggle */}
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
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-3 pr-9 py-2 text-xs text-slate-900 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none p-0.5"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-1 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm text-xs transition-all"
            >
              {isSubmitting
                ? 'Processing...'
                : tab === 'login'
                ? 'Sign In'
                : 'Create Account'}
            </button>
          </form>

          {/* Quick Demo Logins */}
          {tab === 'login' && (
            <div className="mt-4 pt-3.5 border-t border-slate-100">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center mb-2">
                1-Click Demo Accounts
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('owner@242acres.com')}
                  className="py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-medium text-center transition-colors text-[11px]"
                >
                  Demo Owner
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('buyer@242acres.com')}
                  className="py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-medium text-center transition-colors text-[11px]"
                >
                  Demo Buyer
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
