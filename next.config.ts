import type { NextConfig } from 'next';
const host = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL) : null;
const config: NextConfig = {
  devIndicators: false,
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
  images: { remotePatterns: host ? [new URL('/storage/v1/object/public/hotel-media/**', host)] : [] },
  async headers() {
    return [{source:'/:path*',headers:[
      {key:'X-Content-Type-Options',value:'nosniff'},
      {key:'X-Frame-Options',value:'DENY'},
      {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
      {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},
      {key:'Content-Security-Policy',value:"frame-ancestors 'none'; object-src 'none'; base-uri 'self'"},
    ]}];
  },
};
export default config;



