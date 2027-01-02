import createMDX from "@next/mdx";
import type { NextConfig } from "next";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";

/** @type {import('next').NextConfig} */
const nextConfig: NextConfig = {
  // Isolate verification builds from an open development server.
  distDir: process.env.NEXT_OUTPUT_DIR || ".next",
  // The first-run CMS import reads these source files at request time.
  outputFileTracingIncludes: {
    "/api/admin/initialize": [
      "./src/content/posts/*.mdx",
      "./src/content/journey/journey.json",
    ],
  },
  experimental: {
    mdxRs: true,
  },
  async redirects() {
    return [{
      source: "/:path*",
      has: [{ type: "host", value: "amansagar.in" }],
      destination: "https://www.amansagar.in/:path*",
      statusCode: 301,
    }, {
      // Veycadre was called QuickCut.
      source: "/projects/quickcut.md",
      destination: "/projects/veycadre.md",
      permanent: true,
    }, {
      source: "/projects/quickcut/og.png",
      destination: "/projects/veycadre/og.jpg",
      permanent: true,
    }, {
      source: "/projects/quickcut/:path*",
      destination: "/projects/veycadre/:path*",
      permanent: true,
    }, {
      source: "/blog/:path*",
      destination: "/writing/:path*",
      permanent: true,
    }];
  },
  async headers() {
    return [
      {
        // Apply these headers to all routes
        source: "/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/api/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/api/admin/documents/:id/preview",
        headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }],
      },
    ];
  },
  pageExtensions: ["ts", "tsx", "js", "jsx", "md", "mdx"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "via.placeholder.com",
      },
      {
        protocol: "https",
        hostname: "aceternity.com",
      },
      {
        protocol: "https",
        hostname: "assets.aceternity.com",
      },
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "github.com",
      },
      {
        protocol: "https",
        hostname: "*.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
    minimumCacheTTL: 60 * 60 * 24 * 7, // 1 week
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
};

const withMDX = createMDX({
  extension: /\.mdx?$/,
  options: {
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      rehypeHighlight,
      rehypeSlug,
      [rehypeAutolinkHeadings, { behavior: "wrap" }],
    ],
  },
});

export default withMDX(nextConfig);
