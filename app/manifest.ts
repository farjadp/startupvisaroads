import type { MetadataRoute } from 'next';
import { SITE_NAME } from '@/lib/seo';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: 'SVR',
    description: 'Mentorship and startup readiness for Startup Visa and global migration programs.',
    start_url: '/en',
    display: 'standalone',
    background_color: '#F2F0E9',
    theme_color: '#1B2A44',
    icons: [
      { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
