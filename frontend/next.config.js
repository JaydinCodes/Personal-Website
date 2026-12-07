const path = require('node:path')

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: path.resolve(__dirname, '..'),
  devIndicators: false,
  async rewrites() {
    const apiTarget = process.env.API_PROXY_TARGET?.replace(/\/+$/, '')
    if (!apiTarget) return []
    return [
      {
        source: '/api/:path*',
        destination: `${apiTarget}/api/:path*`,
      },
    ]
  },
}

module.exports = nextConfig
