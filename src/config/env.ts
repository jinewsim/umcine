// Vite 전용 import.meta.env.VITE_* 는 Next.js에서 동작하지 않아요.
// 브라우저에서 읽어야 하는 값은 NEXT_PUBLIC_ 접두사를 붙이고, process.env.NEXT_PUBLIC_* 형태로 그대로 적어야
// 빌드할 때 값이 코드에 채워져요. (process.env[name]처럼 동적으로 읽으면 채워지지 않아요.)
const tmdbApiBaseUrl = process.env.NEXT_PUBLIC_TMDB_API_BASE_URL;
const tmdbAccessToken = process.env.NEXT_PUBLIC_TMDB_ACCESS_TOKEN;

if (!tmdbApiBaseUrl || !tmdbAccessToken) {
  throw new Error("TMDB 환경 변수가 필요해요.");
}

export const env = {
  tmdbApiBaseUrl,
  tmdbAccessToken,
  // 회원 서버(Spring Boot) 주소
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || "",
};
