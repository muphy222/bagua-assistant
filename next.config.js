/** @type {import('next').NextConfig} */
const nextConfig = {
  // Next.js 14 已默认启用 App Router
  
  // 允许导入 JSON 文件
  webpack: (config) => {
    config.module.rules.push({
      test: /\.json$/,
      type: 'json',
    });
    return config;
  },
}

module.exports = nextConfig
