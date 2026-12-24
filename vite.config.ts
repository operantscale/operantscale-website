import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));

  return {
    plugins: [
      tailwindcss(),
      tanstackStart({
        importProtection: {
          behavior: "error",
          client: { files: ["**/*.server.*"], specifiers: ["server-only"] },
        },
      }),
      react(),
      nitro({
        preset: "vercel",
        // Redirects live here, not in vercel.json: Nitro writes them into the Build Output config Vercel serves.
        routeRules: {
          "/**": {
            headers: {
              // Report-only until the analytics and consent flows are checked in production.
              "Content-Security-Policy-Report-Only": [
                "default-src 'self'",
                "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://va.vercel-scripts.com",
                "style-src 'self' 'unsafe-inline'",
                "img-src 'self' data: https://www.googletagmanager.com https://*.google-analytics.com",
                "font-src 'self'",
                "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://va.vercel-scripts.com",
                "base-uri 'self'",
                "form-action 'self'",
                "object-src 'none'",
              ].join("; "),
              "X-Content-Type-Options": "nosniff",
              "Referrer-Policy": "strict-origin-when-cross-origin",
              "X-Frame-Options": "SAMEORIGIN",
              "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
              "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
            },
          },
          "/fonts/**": { headers: { "Cache-Control": "public, max-age=31536000, immutable" } },
          "/privacy": { redirect: { to: "/privacy-policy", status: 308 } },
          "/solutions": { redirect: { to: "/#what-we-do", status: 308 } },
          "/about": { redirect: { to: "/#what-we-do", status: 308 } },
          "/how-it-works": { redirect: { to: "/#how-it-works", status: 308 } },
          "/work": { redirect: { to: "/demo", status: 308 } },
          // Browsers and crawlers request /favicon.ico by default; the real file lives in /favicon/.
          "/favicon.ico": { redirect: { to: "/favicon/favicon.ico", status: 308 } },
          // There is no services index page yet; send trimmed URLs to the services section.
          "/services": { redirect: { to: "/#what-we-do", status: 308 } },
        },
      }),
    ],
    resolve: {
      tsconfigPaths: true,
      dedupe: ["react", "react-dom"],
    },
  };
});
