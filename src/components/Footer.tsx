import React from 'react';
import Link from 'next/link';
import { Building2, ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 pt-12 pb-8 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-12 border-b border-slate-900">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">
                <Building2 className="w-4 h-4" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                242<span className="text-blue-500">acres</span>
              </span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
              India&apos;s fastest-growing verified real estate portal. Search over 50,000+ verified properties with direct owner connections and zero brokerage.
            </p>
            <div className="flex items-center space-x-2 text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-semibold text-slate-300">100% Zero Brokerage Verified Portal</span>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase tracking-wider text-xs">Explore</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/properties?listing_type=sell" className="hover:text-white transition-colors">
                  Properties for Sale
                </Link>
              </li>
              <li>
                <Link href="/properties?listing_type=rent" className="hover:text-white transition-colors">
                  Flats for Rent
                </Link>
              </li>
              <li>
                <Link href="/properties?property_type=commercial" className="hover:text-white transition-colors">
                  Commercial Properties
                </Link>
              </li>
              <li>
                <Link href="/post-property" className="hover:text-white transition-colors">
                  Post Property Free
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase tracking-wider text-xs">Top Metros</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/properties?city=Bangalore" className="hover:text-white transition-colors">
                  Bangalore Real Estate
                </Link>
              </li>
              <li>
                <Link href="/properties?city=Mumbai" className="hover:text-white transition-colors">
                  Mumbai Properties
                </Link>
              </li>
              <li>
                <Link href="/properties?city=Gurugram" className="hover:text-white transition-colors">
                  Gurugram / NCR
                </Link>
              </li>
              <li>
                <Link href="/properties?city=Hyderabad" className="hover:text-white transition-colors">
                  Hyderabad Properties
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase tracking-wider text-xs">Support</h4>
            <ul className="space-y-2 text-slate-400">
              <li className="flex items-center space-x-2">
                <Mail className="w-3.5 h-3.5 text-blue-500" />
                <span>support@242acres.com</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="w-3.5 h-3.5 text-blue-500" />
                <span>+91 (080) 4242-ACRES</span>
              </li>
              <li className="flex items-start space-x-2">
                <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                <span>Indiranagar 100ft Road, Bangalore, Karnataka</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-500 text-[11px]">
          <p>© {new Date().getFullYear()} 242acres Technologies Pvt Ltd. All rights reserved.</p>
          <div className="flex items-center space-x-4">
            <span>RERA Compliant</span>
            <span>•</span>
            <span>Privacy Policy</span>
            <span>•</span>
            <span>Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
