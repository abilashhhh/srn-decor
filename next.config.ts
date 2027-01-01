import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // PDFs: pdfkit reads its own files, and the fonts are read from disk.
  serverExternalPackages: ["pdfkit"],
  outputFileTracingIncludes: { "/admin/**": ["./src/assets/fonts/*.ttf", "./src/lib/admin/photos/*.jpg", "./public/brand/srn-logo.png"] },
  experimental: {
    // The root layout lives in app/[lang], so the site-wide 404 is
    // app/global-not-found.tsx (see the Next.js not-found docs).
    globalNotFound: true,
    // Item photos are shrunk in the browser before upload; this leaves
    // room for the rare photo that has to be sent as-is.
    serverActions: { bodySizeLimit: "4mb" },
  },
  images: {
    // Placeholder photos come from Unsplash. Once you switch to your own
    // photos in /public, this can be removed.
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com", pathname: "/photo-**" }],
  },
  async redirects() {
    // Replaced or renamed services: old links go to the page that took their place.
    return [
      { source: "/services/stage-lighting-sound", destination: "/services/panthal-work", permanent: true },
      { source: "/ml/services/stage-lighting-sound", destination: "/ml/services/panthal-work", permanent: true },
      { source: "/services/corporate-events", destination: "/services/meetings-functions", permanent: true },
      { source: "/ml/services/corporate-events", destination: "/ml/services/meetings-functions", permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
