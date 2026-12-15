import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components and Partial Prefetching removed
  // to prevent prerender errors with dynamic values like new Date()
};

export default nextConfig;