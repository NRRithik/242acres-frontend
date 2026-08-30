import './globals.css';
import React, { ReactNode } from 'react';
import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AuthModal from '../components/AuthModal';
import { AuthProvider } from '../context/AuthContext';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: '242acres | Buy, Rent & Sell Properties in India - Verified Listings',
    template: '%s | 242acres',
  },
  description:
    'Search 50,000+ verified apartments, independent villas, builder floors, plots, and commercial properties across Bangalore, Mumbai, Delhi NCR, Hyderabad, Pune, and Chennai.',
  keywords: [
    'real estate india',
    'property for sale',
    'flats for rent',
    'apartments bangalore',
    'mumbai real estate',
    'no broker property',
    '242acres',
  ],
  authors: [{ name: '242acres Technologies' }],
  openGraph: {
    title: '242acres | Real Estate Platform',
    description: 'Find verified properties with direct owner connections across India.',
    url: 'http://localhost:3000',
    siteName: '242acres',
    locale: 'en_IN',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`scroll-smooth ${plusJakartaSans.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#fafbfc] text-slate-900 font-sans antialiased selection:bg-blue-600 selection:text-white">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <AuthModal />
        </AuthProvider>
      </body>
    </html>
  );
}
