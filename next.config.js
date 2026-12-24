const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

// Turnstile, on the contact page, is the only outside service.
// - 'wasm-unsafe-eval': PDF.js decodes the scanned pages with WebAssembly
// - 'unsafe-inline' for scripts: Next.js starts each static page with an inline
//   script, whose hash is only known once the site is built
// - 'unsafe-inline' for styles: sizes written by React and PDF.js
const TURNSTILE = "https://challenges.cloudflare.com";
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' ${TURNSTILE}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' ${TURNSTILE}`,
  `frame-src ${TURNSTILE}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Optimize images
  images: {
    formats: ["image/avif", "image/webp"],
    // 1536: the covers and the clippings on a computer with a dense screen
    deviceSizes: [640, 750, 828, 1080, 1200, 1536, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
  },
  // Security headers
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
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
          },
        ],
      },
      // Files of the public folder have no hash in their name: a day, then a check
      ...["/img/:path*", "/assets/:path*"].map((source) => ({
        source,
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      })),
      // The name of the folder changes with the book
      {
        source: "/book-pages/:book/:page",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      // The reader asks for its worker with the version of PDF.js in the address
      {
        source: "/static/scripts/pdf.worker.min.mjs",
        has: [{ type: "query", key: "v" }],
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      // Not on the books themselves: the PDF viewer of the browser opens them.
      // Not in development either, where Next.js needs eval.
      ...(process.env.NODE_ENV === "production"
        ? [
            {
              source: "/((?!assets/).*)",
              headers: [
                { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
              ],
            },
          ]
        : []),
    ];
  },
};

module.exports = withBundleAnalyzer(nextConfig);
