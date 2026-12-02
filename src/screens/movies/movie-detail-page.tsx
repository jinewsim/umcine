"use client";

import Link from "next/link";
import { MovieRating } from "@/components/movies/movie-rating";
import { useQuery } from "@tanstack/react-query";
import { getMovieDetail } from "../../api/movies/get-movie-detail";
import { getMovieDetailErrorMessage } from "../../utils/movies/get-movie-detail-error-message";
import { getTmdbPosterUrl, getTmdbBackdropUrl } from "../../utils/movies/tmdb-image";
import { TmdbImage } from "../../components/movies/tmdb-image";
import { BookmarkButton } from "../../components/bookmark-button";

function MovieDetailPageContent({ movieId }: { movieId: string }) {
  const parsedMovieId = Number(movieId);
  const isValidId = Number.isInteger(parsedMovieId) && parsedMovieId > 0;

  // TanStack Query를 통한 영화 상세 정보 조회
  const movieDetailQuery = useQuery({
    queryKey: ["movies", "detail", parsedMovieId],
    queryFn: () => getMovieDetail(parsedMovieId),
    enabled: isValidId,
    staleTime: 30 * 1000,
  });

  const movie = movieDetailQuery.data;

  // 로딩, 오류, 잘못된 영화 번호 처리
  const statusMessage = !isValidId
    ? "올바르지 않은 영화 번호예요."
    : movieDetailQuery.isPending
      ? "영화 정보를 불러오는 중이에요."
      : movieDetailQuery.isError
        ? getMovieDetailErrorMessage(movieDetailQuery.error)
        : !movie
          ? "영화를 찾을 수 없어요."
          : null;

  if (statusMessage || !movie) {
    return (
      <main
        className="mx-auto w-full max-w-[1440px] flex-1 px-5 py-10 sm:px-10 xl:px-20"
        role={!isValidId || movieDetailQuery.isError ? "alert" : "status"}
      >
        {statusMessage ?? "영화를 찾을 수 없어요."}
      </main>
    );
  }

  return (
    <main className="w-full flex-1">
      <section className="relative h-[365px] overflow-hidden bg-[#17191E] sm:h-[365px]">
        <TmdbImage
          src={getTmdbBackdropUrl(movie.backdrop_path)}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/25 to-transparent" />

        <div className="absolute inset-x-0 top-0 mx-auto w-full max-w-[1440px] px-5 pt-6 sm:px-10 xl:px-20">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[14px] font-bold text-white no-underline"
          >
            ‹ <span>영화 목록</span>
          </Link>
        </div>

        <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-[1440px] px-5 pb-7 text-white sm:px-10 xl:px-20">
          <h1 className="text-[clamp(26px,3vw,38px)] leading-tight font-extrabold tracking-[-1px]">
            {movie.title}
          </h1>

          <p className="mt-2 text-[14px]">
            {movie.original_title}
          </p>

          <div className="mt-2 flex flex-wrap gap-x-3 text-[13px] font-medium">
            <span>{movie.release_date}</span>
            <span>
              {movie.genres.map((genre) => genre.name).join(", ")}
            </span>
            <span>
              {typeof movie.runtime === "number"
                ? `${Math.floor(movie.runtime / 60)}시간 ${movie.runtime % 60}분`
                : "상영 시간 정보가 없어요."}
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-[1440px] gap-8 px-5 pt-6 pb-20 sm:px-10 lg:grid-cols-[200px_minmax(0,1fr)_329px] lg:gap-8 xl:px-20">
        <TmdbImage
          src={getTmdbPosterUrl(movie.poster_path)}
          alt={`${movie.title} 포스터`}
          className="h-[286px] w-[200px] rounded-[8px] object-cover shadow-lg"
        />

        <section className="min-w-0">
          <h2 className="text-[22px] font-bold text-[#17191E]">
            {movie.tagline}
          </h2>

          <p className="mt-4 text-[14px] leading-[1.8] text-[#606774]">
            {movie.overview}
          </p>

          <BookmarkButton
            movieId={movie.id}
            movieTitle={movie.title}
            variant="detail"
            className="mt-5"
          />
        </section>

        <MovieRating movieId={movie.id} />
      </div>
    </main>
  );
}

/** useParams 대신 app/movies/[movieId]/page.tsx에서 await params로 읽은 값을 props로 받아요. */
export function MovieDetailPage({ movieId }: { movieId: string }) {
  return <MovieDetailPageContent key={movieId} movieId={movieId} />;
}
