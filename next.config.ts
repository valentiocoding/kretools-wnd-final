import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images:{
    remotePatterns:[
      {
        protocol: 'https',
        hostname: 'images.kretools.id'
      }
    ]
  },
  /* config options here */
  experimental:{
    serverActions:{
      bodySizeLimit:'50mb'
    }
  }
};

export default nextConfig;
