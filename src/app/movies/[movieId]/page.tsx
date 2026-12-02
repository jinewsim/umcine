import type { Metadata } from "next";
import { Suspense } from "react";
import { MovieDetailPage } from "@/screens/movies/movie-detail-page";

interface MovieDetailRouteProps {
  params: Promise<{ movieId: string }>;
}

export const metadata: Metadata = {
  title: "영화 상세",
  description: "영화의 줄거리, 장르, 상영 시간을 확인하고 평점과 즐겨찾기를 남겨요.",
};

// TanStack Router의 routes/movies.$movieId.tsx 역할을 해요.
// movieId는 요청을 받은 뒤에 알 수 있는 값이라, await params를 Suspense 경계 안에서 실행해요.
export default function Page({ params }: MovieDetailRouteProps) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 py-10 sm:px-10 xl:px-20" role="status">
          영화 상세 정보를 불러오는 중이에요.
        </main>
      }
    >
      <MovieDetailScreen params={params} />
    </Suspense>
  );
}

async function MovieDetailScreen({ params }: MovieDetailRouteProps) {
  const { movieId } = await params;
  // useParams 대신 서버에서 읽은 값을 Client Component에 props로 넘겨요.
  return <MovieDetailPage movieId={movieId} />;
}
