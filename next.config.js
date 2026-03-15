/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'vendoor.ng' },
      { protocol: 'https', hostname: '*.vendoor.ng' },
    ],
  },
}

module.exports = nextConfig
