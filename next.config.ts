import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // 禁用构建时的 ESLint 检查（Netlify 部署时 ESLint 配置可能与本地不同）
  eslint: {
    ignoreDuringBuilds: true,
  },
  // 禁用构建时的类型检查（加速构建）
  typescript: {
    ignoreBuildErrors: true,
  },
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
  // 注意：Netlify 部署时不要使用 output: 'standalone'，会导致 API 路由 404
  // output: 'standalone',
};

export default nextConfig;
