import type { NextConfig } from "next";

// 10주차: Vercel(HTTPS)에서 EC2(HTTP) API를 브라우저가 직접 부르면 혼합 콘텐츠로 차단돼요.
// 그래서 브라우저는 같은 주소의 /api/... 로 요청하고, Vercel 서버가 EC2로 대신 전달하게 해요.
// API_PROXY_TARGET 예) http://{EC2_PUBLIC_IP}:8080  (값이 없으면 프록시를 쓰지 않아요)
const apiProxyTarget = process.env.API_PROXY_TARGET?.replace(/\/+$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    if (!apiProxyTarget) return [];
    return [
      {
        source: "/api/:path*",
        destination: `${apiProxyTarget}/:path*`,
      },
    ];
  },
  // create-next-app 16.4 기본 설정을 그대로 가져왔어요.
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      // Vite의 @tailwindcss/vite 플러그인 대신 Turbopack용 Tailwind 로더를 사용해요.
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
