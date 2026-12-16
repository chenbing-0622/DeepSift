/** @type {import('next').NextConfig} */
const nextConfig = {
  // EdgeOne Pages 等平台需要标准的 .next 产物，由平台适配层接管 SSR/路由。
  // 仅 Docker/常驻 Node 部署时设置 NEXT_OUTPUT=standalone（见 Dockerfile）。
  ...(process.env.NEXT_OUTPUT === "standalone" ? { output: "standalone" } : {}),
};

export default nextConfig;

