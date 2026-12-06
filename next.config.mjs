/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "img-src 'self' data: blob: https://images.unsplash.com https://images.pexels.com",
      "style-src 'self' 'unsafe-inline'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "font-src 'self' data:",
      "connect-src 'self'",
      "frame-ancestors 'self'",
      "base-uri 'self'"
    ].join("; ")
  }
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  // Untuk build Docker: `DOCKER_BUILD=1 npm run build` -> output standalone.
  output: process.env.DOCKER_BUILD ? "standalone" : undefined,
  images: {
    // Mitigasi advisory Next (RCE via Image Optimization SVG/AVIF):
    // hanya domain tepercaya, tolak SVG, batasi format ke WebP.
    dangerouslyAllowSVG: false,
    formats: ["image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "images.pexels.com" }
    ]
  },
  experimental: {
    // Jangan bundle paket server ini — biarkan di-require dari node_modules
    serverComponentsExternalPackages: ["@electric-sql/pglite", "pg", "bcryptjs", "nodemailer", "pdf-lib"]
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  }
};

export default nextConfig;
