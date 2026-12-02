import type { Metadata } from "next";
import { MovieListPage } from "@/screens/movies/movie-list-page";

// TanStack Router의 routes/index.tsx 역할을 해요.
export const metadata: Metadata = {
  // 루트 layout과 같은 위치라 title.template이 적용되지 않아서 직접 적어요.
  title: { absolute: "지금 인기 있는 영화 | UMCine" },
  description: "TMDB 인기 영화 목록을 둘러봐요.",
};

export default function Page() {
  return <MovieListPage />;
}
