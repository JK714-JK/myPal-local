/** @type {import('next').NextConfig} */
const nextConfig = {
  // `standalone` emits a minimal server bundle at .next/standalone — required
  // for a small Docker image. Vercel ignores this flag.
  output: 'standalone',
  transpilePackages: ['@mypal/types'],
  experimental: {
    serverComponentsExternalPackages: [],
  },
  // Allow CSS imports from node_modules (e.g. react-big-calendar)
  webpack(config) {
    return config;
  },
};

module.exports = nextConfig;
