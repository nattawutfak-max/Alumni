/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    const adminUrl = process.env.ADMIN_API_URL || 'http://localhost:3001';
    return [{ source: '/api/shared/qr/:code', destination: `${adminUrl}/api/qr/:code` }];
  },
};

export default nextConfig;
