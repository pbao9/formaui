import { createMDX } from "fumadocs-mdx/next"
import type { NextConfig } from "next"

const withMDX = createMDX({ macro: { include: ["lib/**/*.ts"] } })

const nextConfig: NextConfig = {
  reactStrictMode: true,
}

export default withMDX(nextConfig)
