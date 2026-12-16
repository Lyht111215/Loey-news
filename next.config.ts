import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // outputFileTracingRoot: path.resolve(__dirname, '../../'),  // Uncomment and add 'import path from "path"' if needed
  /* config options here */
  serverExternalPackages: ['coze-coding-dev-sdk'],
  allowedDevOrigins: ['*.dev.coze.site'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*',
        pathname: '/**',
      },
    ],
  },
  // 禁用静态预渲染，避免 useSearchParams 在构建时报错
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
  // 让所有页面都在服务器端渲染，而不是静态预渲染
  output: 'standalone',
};

export default nextConfig;
