import type { NextConfig } from "next";

const production = process.env.NODE_ENV === "production";
const policy = [
  "default-src 'self'", `script-src 'self' 'unsafe-inline'${production ? "" : " 'unsafe-eval'"}`, "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:", "font-src 'self'", `connect-src 'self'${production ? "" : " ws:"}`, "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
].join("; ");

const config: NextConfig = {
  poweredByHeader: false,
  images: { localPatterns: [{ pathname: "/work/**" }, { pathname: "/media/**" }, { pathname: "/scan-large.webp" }, { pathname: "/umar.webp" }] },
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  headers: async () => [{ source: "/:path*", headers: [
    { key: "Content-Security-Policy", value: policy }, { key: "X-Content-Type-Options", value: "nosniff" }, { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }, { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ...(production ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
  ] }],
};
export default config;
