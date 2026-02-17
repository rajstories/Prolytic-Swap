/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.ytimg.com'
      }
    ]
  },
  webpack: (config, { isServer }) => {
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      canvas: false
    };

    if (isServer) {
      config.externals = [...config.externals, { canvas: 'canvas' }];
    }

    return config;
  }
};

export default nextConfig;
