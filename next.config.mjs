// Two builds from one code base:
// - the website (Vercel): a normal Next.js build with the headers below;
// - the phone app (Capacitor, App Store): NATIVE_BUILD=1 makes a static export in out/,
//   which is bundled inside the app so every book reads offline. Headers do not apply there.
const native = process.env.NATIVE_BUILD === "1";

/** @type {import('next').NextConfig} */
const nextConfig = native
  ? {
      reactStrictMode: true,
      output: "export",
      images: { unoptimized: true },
      env: { NEXT_PUBLIC_NATIVE: "1" },
    }
  : {
      reactStrictMode: true,
      async headers() {
        return [
          {
            // The app may be shown inside a page on sanmarkkamlife.org, and nowhere else.
            source: "/:path*",
            headers: [
              {
                key: "Content-Security-Policy",
                value: "frame-ancestors 'self' https://sanmarkkamlife.org https://*.sanmarkkamlife.org",
              },
            ],
          },
          {
            // Book data changes only when the books are re-exported; let phones revalidate.
            source: "/data/:path*",
            headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }],
          },
          {
            source: "/sw.js",
            headers: [{ key: "Cache-Control", value: "no-cache" }],
          },
        ];
      },
    };

export default nextConfig;
