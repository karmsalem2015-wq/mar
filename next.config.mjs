/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  async redirects() {
    return [
      {
        source: '/media/hero/mobile-hls-abr-v1/master.m3u8',
        destination: '/media/hero/mobile-hls-abr-static-v1/master-hq.m3u8',
        permanent: false,
      },
      {
        source: '/media/hero/mobile-hls-abr-v2/master.m3u8',
        destination: '/media/hero/mobile-hls-abr-static-v1/master-hq.m3u8',
        permanent: false,
      },
      {
        source: '/media/hero/mobile-hls-v3/index.m3u8',
        destination: '/media/hero/mobile-hls-abr-static-v1/1080/index.m3u8',
        permanent: false,
      },
      {
        source: '/media/hero/mobile-hls-abr-v2/master-hq.m3u8',
        destination: '/media/hero/mobile-hls-abr-static-v1/master-hq.m3u8',
        permanent: false,
      },
      {
        source: '/media/hero/desktop-hls-abr-v1/master.m3u8',
        destination: '/media/hero/desktop-hls-abr-static-v1/master.m3u8',
        permanent: false,
      },
      {
        source: '/dashboard',
        destination: '/mar-cp',
        permanent: false,
      },
      {
        source: '/admin',
        destination: '/mar-cp',
        permanent: false,
      },
      {
        source: '/cp',
        destination: '/mar-cp',
        permanent: false,
      },
      {
        source: '/control-panel',
        destination: '/mar-cp',
        permanent: false,
      },
    ];
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 2678400,
    qualities: [75, 90, 95],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'egkxzaalxtcbujekevwm.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/**',
      },
      {
        protocol: 'https',
        hostname: 'zrbwtxufgtwtrkjvlwwi.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/**',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/**',
      },
    ],
  },

  // Security Headers to pass Google Safe Browsing checks
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com data:",
              "img-src 'self' data: blob: https://egkxzaalxtcbujekevwm.supabase.co https://zrbwtxufgtwtrkjvlwwi.supabase.co https://res.cloudinary.com https://*.tile.openstreetmap.org https://unpkg.com",
              "media-src 'self' blob: https://res.cloudinary.com",
              "connect-src 'self' https://egkxzaalxtcbujekevwm.supabase.co https://zrbwtxufgtwtrkjvlwwi.supabase.co https://api.cloudinary.com https://res.cloudinary.com https://nominatim.openstreetmap.org",
              "frame-src 'self' https://maps.google.com https://www.google.com https://my.matterport.com",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join('; '),
          },
        ],
      },
      {
        source: '/media/hero/mobile-hls-abr-static-v1/master-hq.m3u8',
        headers: [{ key: 'Content-Type', value: 'application/vnd.apple.mpegurl' }],
      },
      {
        source: '/media/hero/mobile-hls-abr-static-v1/:quality/index.m3u8',
        headers: [{ key: 'Content-Type', value: 'application/vnd.apple.mpegurl' }],
      },
      {
        source: '/media/hero/mobile-hls-abr-static-v1/:quality/:file.m4s',
        headers: [{ key: 'Content-Type', value: 'video/iso.segment' }],
      },
      {
        source: '/media/hero/desktop-hls-abr-static-v1/master.m3u8',
        headers: [{ key: 'Content-Type', value: 'application/vnd.apple.mpegurl' }],
      },
      {
        source: '/media/hero/desktop-hls-abr-static-v1/:quality/index.m3u8',
        headers: [{ key: 'Content-Type', value: 'application/vnd.apple.mpegurl' }],
      },
      {
        source: '/media/hero/desktop-hls-abr-static-v1/:quality/:file.m4s',
        headers: [{ key: 'Content-Type', value: 'video/iso.segment' }],
      },
      {
        source: '/media/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/cities/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/projects/:file(.*\\.(?:webp|png|jpg|jpeg|avif|svg|mp4))',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/properties/:file(.*\\.(?:webp|png|jpg|jpeg|avif|svg|mp4))',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/:file([^/]+\\.(?:webp|png|jpg|jpeg|avif|svg|ico))',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
