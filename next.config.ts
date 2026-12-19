import type { NextConfig } from 'next';
const host = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL) : null;
const deploymentHost = process.env.VERCEL_ENV === 'production'
  ? process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
  : process.env.VERCEL_URL;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (deploymentHost && 'https://' + deploymentHost);
if (process.env.VERCEL === '1' && (!siteUrl || new URL(siteUrl).protocol !== 'https:')) {
  throw new Error('Set NEXT_PUBLIC_SITE_URL to the HTTPS deployment origin or enable Vercel system environment variables.');
}
const config: NextConfig = {
  env: siteUrl ? { NEXT_PUBLIC_SITE_URL: new URL(siteUrl).origin } : {},
  outputFileTracingIncludes: { '/admin/**': ['./public/images/**/*.webp'] },
  devIndicators: false,
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
  images: { remotePatterns: host ? [new URL('/storage/v1/object/public/hotel-media/**', host)] : [] },
  async headers() {
    const excluded=process.env.VERCEL_ENV==='preview'?['/:path*']:['/admin/:path*','/auth/:path*','/api/:path*','/reservation/success/:path*'];
    return [...excluded.map(source=>({source,headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}]})),{source:'/:path*',headers:[
      {key:'X-Content-Type-Options',value:'nosniff'},
      {key:'X-Frame-Options',value:'DENY'},
      {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
      {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},
      {key:'Content-Security-Policy',value:"frame-ancestors 'none'; object-src 'none'; base-uri 'self'"},
    ]}];
  },
};
export default config;
