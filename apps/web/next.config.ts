import type { NextConfig } from 'next';

const config: NextConfig = {
  poweredByHeader: false,
  // The repository has its own AGENTS.md, so Next.js should not write another one here.
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: { root: import.meta.dirname },
  headers: async () => [{
    source: '/:path*',
    headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'same-origin' },
    ],
  }],
};
export default config;
