import { NextResponse } from 'next/server';
import { propertyApi } from '../../lib/api';

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  let properties: any[] = [];
  try {
    const res = await propertyApi.getAll({ limit: 100 });
    if (res.success && res.data) {
      properties = res.data;
    }
  } catch (e) {}

  const staticUrls = [
    '',
    '/properties',
    '/properties?listing_type=sell',
    '/properties?listing_type=rent',
    '/properties?property_type=commercial',
    '/properties?city=Bangalore',
    '/properties?city=Mumbai',
    '/properties?city=Gurugram',
    '/properties?city=Hyderabad',
    '/properties?city=Pune',
    '/properties?city=Chennai',
    '/post-property',
  ];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${staticUrls
    .map(
      (url) => `
    <url>
      <loc>${baseUrl}${url}</loc>
      <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
      <changefreq>daily</changefreq>
      <priority>${url === '' ? '1.0' : '0.8'}</priority>
    </url>`
    )
    .join('')}
  ${properties
    .map(
      (p) => `
    <url>
      <loc>${baseUrl}/properties/${p.slug || p.id}</loc>
      <lastmod>${new Date(p.updated_at || p.created_at || new Date()).toISOString().split('T')[0]}</lastmod>
      <changefreq>weekly</changefreq>
      <priority>0.9</priority>
    </url>`
    )
    .join('')}
</urlset>`;

  return new NextResponse(sitemap, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
