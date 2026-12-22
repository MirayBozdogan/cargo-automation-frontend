import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
// lib/api.ts ile aynı adres. Tarayıcı yalnız bu API'ye istek atabilir.
const apiOrigin = new URL(process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").origin;

// Sayfalar build sırasında hazırlandığı için Next'in satır içi betikleri 'unsafe-inline' ister;
// istek başına nonce kullanmak bütün sayfaları dinamik yapardı. 'unsafe-eval' ve ws: yalnız "npm run dev" içindir.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self' ${apiOrigin}${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: contentSecurityPolicy },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        // Tarayıcı bu başlığı yalnız HTTPS üzerinden gelirse uygular; yerel HTTP'yi etkilemez.
        { key: "Strict-Transport-Security", value: "max-age=31536000" },
      ],
    }];
  },
};

export default nextConfig;
