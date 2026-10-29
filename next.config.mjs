/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["better-sqlite3", "pdfkit", "mongodb"],
  // pdfkit reads its font metric files at runtime; make sure the serverless bundle ships them.
  outputFileTracingIncludes: { "/quote/[ref]/pdf": ["./node_modules/pdfkit/js/data/**"] },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
