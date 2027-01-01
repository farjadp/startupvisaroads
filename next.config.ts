// ============================================================================
// Config Source: next.config.ts
// Version: 1.0.0 — Next.js Configuration
// Why: Configure Next.js for optimal performance and RTL support
// Features: Strict mode, image optimization, and security headers
// ============================================================================

import createNextIntlPlugin from 'next-intl/plugin';
import type { NextConfig } from "next";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  // Don't advertise the framework (x-powered-by: Next.js) to scanners.
  poweredByHeader: false,

  // Image optimization configuration.
  // Restricted to known hosts to avoid acting as an open image proxy.
  // (Generated/uploaded images are stored as inline base64 data URLs.)
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "fal.media" },
      { protocol: "https", hostname: "*.fal.media" },
      { protocol: "https", hostname: "fal.run" },
      // Object storage (Google Cloud Storage / S3-compatible CDN)
      { protocol: "https", hostname: "storage.googleapis.com" },
      { protocol: "https", hostname: "*.storage.googleapis.com" },
      // Unsplash for editorial photography (Denmark page, etc.)
      { protocol: "https", hostname: "images.unsplash.com" },
      // YouTube thumbnails for the Persian video cards
      { protocol: "https", hostname: "i.ytimg.com" },
    ],
  },

  // Two English pages once described the same visa — /country/australia and
  // /australia/entrepreneur-stream were near-duplicates competing for the same
  // query. The country page is now the single Australian guide and the other
  // permanently redirects into it.
  async redirects() {
    return [
      { source: '/australia/entrepreneur-stream', destination: '/en/country/australia', permanent: true },
      { source: '/:locale(en|fa)/australia/entrepreneur-stream', destination: '/:locale/country/australia', permanent: true },
      // The old Golden Visa page quoted a retired AED 500,000 entrepreneur rule
      // and told readers they would stop paying tax; /country/uae has the
      // ICP-sourced figures. There is no Persian UAE guide, so /fa goes to /en.
      { source: '/uae/golden-visa', destination: '/en/country/uae', permanent: true },
      { source: '/:locale(en|fa)/uae/golden-visa', destination: '/en/country/uae', permanent: true },
    ];
  },

  // Security and SEO headers
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            // Outside sites see only our origin, never a page path, and
            // nothing at all from HTTPS to HTTP.
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            // Browsers always use HTTPS for visaroads.com for a year. No
            // includeSubDomains or preload: every subdomain would have to be
            // HTTPS-only first, and preload is hard to undo.
            key: "Strict-Transport-Security",
            value: "max-age=31536000",
          },
          {
            // The site uses none of these; an injected script cannot either.
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
          },
        ],
      },
      // Website v2 font files (app/globals.css SrVazirmatn, font-display:
      // optional). They must come from cache without a revalidation round
      // trip, or the second page misses optional's ~100 ms window and falls
      // back. The names carry a version (.v1): change it when a file changes.
      {
        source: "/fonts/silk-road/:file*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
