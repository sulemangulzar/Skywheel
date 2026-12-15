import type { NextConfig } from "next";

const isDevelopment = process.env.NODE_ENV === "development";
const developmentScriptPolicy = isDevelopment ? " 'unsafe-eval'" : "";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; " +
              "base-uri 'self'; " +
              "object-src 'none'; " +
              "frame-ancestors 'none'; " +
              `script-src 'self' 'unsafe-inline'${developmentScriptPolicy}; ` +
              "style-src 'self' 'unsafe-inline'; " +
              "img-src 'self' https: data:; " +
              "connect-src 'self' https://run.app http://localhost:8000 http://127.0.0.1:8000;",
          },
        ],
      },
    ];
  },
};
export default nextConfig;
