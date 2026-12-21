const isDev = process.env.NODE_ENV === "development";

// Content Security Policy without nonces, so pages can stay statically rendered.
// 'unsafe-inline' for scripts is required by Next.js in this mode; dev also needs 'unsafe-eval'.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  // Keeps every page, image and file out of search engines and AI tools.
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive, nosnippet, noimageindex" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    // 90 is used for the small Vision and Mission photos, whose sources are only 600px wide.
    qualities: [75, 90],
    // WebP only. AVIF is smaller but far heavier to encode: a tablet or laptop asking
    // for several large photos at once pushed the server past Render Starter's 512 MB
    // and crashed it (502s). Revisit AVIF only on a larger plan or behind a CDN cache.
    formats: ["image/webp"],
    // Default sizes plus 460, so the 230px hero and loader logos on phones get a
    // close match instead of jumping from 384 to 640.
    imageSizes: [32, 48, 64, 96, 128, 256, 384, 460],
    // Resized images are cached for 30 days. Static imports have hashed names, so a new
    // image always gets a new address; replace a file in public/ under a new name.
    minimumCacheTTL: 2592000,
  },
  experimental: {
    // Resize one image at a time, so a burst of requests queues instead of
    // running out of memory.
    imgOptConcurrency: 1,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    const cache = (value) => [{ key: "Cache-Control", value }];
    return [
      { source: "/:path*", headers: securityHeaders },
      // Files in public/ have fixed names, so browsers keep them a week and refresh in the background.
      { source: "/images/:path*", headers: cache("public, max-age=604800, stale-while-revalidate=86400") },
      { source: "/portfolio/:path*", headers: cache("public, max-age=604800, stale-while-revalidate=86400") },
      { source: "/logo/:path*", headers: cache("public, max-age=604800, stale-while-revalidate=86400") },
      { source: "/flags/:path*", headers: cache("public, max-age=31536000, immutable") },
    ];
  },
};

export default nextConfig;
