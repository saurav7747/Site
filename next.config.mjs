/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // three.js / R3F ship modern ESM — transpile so Next's SWC handles them consistently.
  transpilePackages: ['three'],
};

export default nextConfig;
