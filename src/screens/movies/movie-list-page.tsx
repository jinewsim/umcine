"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import MovieGrid from "../../components/movies/movie-grid";
import { getMovies } from "../../api/movies/get-movies";

export function MovieListPage() {
  // 현재 페이지 번호
  const [page, setPage] = useState(1);

  // TanStack Query로 영화 목록 조회
  const moviesQuery = useQuery({
    queryKey: ["movies", "list", { page }],
    queryFn: () => getMovies({ page }),
  });

  // API 응답에서 영화 목록과 전체 페이지 수 가져오기
  const movies = moviesQuery.data?.results ?? [];
  const totalPages = moviesQuery.data?.total_pages ?? 0;

  // 페이지 변경 함수
  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
  };

  return (
    <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 py-8 sm:px-10 xl:px-20">
      <h1 className="mb-7 text-[32px] font-bold text-[#17191E]">
        지금 인기 있는 영화
      </h1>

      {moviesQuery.isPending ? (
        <p role="status">영화 목록을 불러오는 중이에요.</p>
      ) : moviesQuery.isError ? (
        <p role="alert">영화 목록을 불러오지 못했어요.</p>
      ) : movies.length === 0 ? (
        <p>조건에 맞는 영화가 없어요.</p>
      ) : (
        <>
          <MovieGrid movies={movies} />

          {/* 페이지 이동 버튼 */}
          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 1}
              className="rounded border px-4 py-2 disabled:opacity-50"
            >
              이전
            </button>

            <span>
              {page} / {totalPages}
            </span>

            <button
              type="button"
              onClick={() => handlePageChange(page + 1)}
              disabled={page >= totalPages}
              className="rounded border px-4 py-2 disabled:opacity-50"
            >
              다음
            </button>
          </div>
        </>
      )}
    </main>
  );
}
