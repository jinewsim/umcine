"use client";

import { useState } from "react";
import Link from "next/link";
import { useQueries } from "@tanstack/react-query";
import { getMovieDetail } from "@/api/movies/get-movie-detail";
import type { TmdbMovieListItem } from "@/api/movies/models";
import MovieGrid from "@/components/movies/movie-grid";
import { ProfileAvatar } from "@/components/my/profile-avatar";
import { useFavoritesQuery } from "@/hooks/use-favorites";
import { useMeQuery } from "@/hooks/use-member";
import { useProfileImage } from "@/stores/profile-store";

const BOOKMARKS_PER_PAGE = 10;

export function MyInfoPage() {
  const me = useMeQuery();
  const profileImageUrl = useProfileImage();
  const favorites = useFavoritesQuery();
  const bookmarkedMovieIds = favorites.data?.map((favorite) => favorite.movieId) ?? [];
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(bookmarkedMovieIds.length / BOOKMARKS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageMovieIds = bookmarkedMovieIds.slice(
    (currentPage - 1) * BOOKMARKS_PER_PAGE,
    currentPage * BOOKMARKS_PER_PAGE,
  );

  // 즐겨찾기한 영화 ID로 상세 정보를 조회 (상세 화면과 같은 queryKey로 캐시 공유)
  const movieQueries = useQueries({
    queries: pageMovieIds.map((movieId) => ({
      queryKey: ["movies", "detail", movieId],
      queryFn: () => getMovieDetail(movieId),
    })),
  });

  const isPending = movieQueries.some((query) => query.isPending);
  const isError = movieQueries.some((query) => query.isError);
  const movies: TmdbMovieListItem[] = movieQueries.flatMap((query) =>
    query.data ? [{ ...query.data, genre_ids: query.data.genres.map((genre) => genre.id) }] : [],
  );

  if (me.isPending) return <p role="status" className="p-8">내 정보를 불러오는 중이에요.</p>;
  if (me.isError) return <p role="alert" className="p-8">내 정보를 불러오지 못했어요.</p>;

  return (
    <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 py-8 sm:px-10 xl:px-20">
      <div className="flex items-center justify-between gap-4 border-b border-[#E3E6EB] pb-5">
        <h1 className="text-[28px] leading-[34px] font-extrabold text-[#17191E]">내 정보</h1>
        <Link
          href="/my/edit"
          className="flex h-9 items-center rounded-[8px] bg-[#4C63E3] px-4 text-[13px] font-extrabold text-white no-underline hover:bg-[#3F55D1]"
        >
          정보 수정
        </Link>
      </div>

      <section className="border-b border-[#E3E6EB] py-6" aria-labelledby="basic-info-title">
        <h2 id="basic-info-title" className="mb-4 text-[15px] font-extrabold text-[#17191E]">기본 정보</h2>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <ProfileAvatar imageUrl={profileImageUrl} nickname={me.data?.nickname ?? ""} className="h-[72px] w-[72px]" />
          <dl className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-[11px] text-[#969DA8]">닉네임</dt>
              <dd className="mt-1 text-[15px] font-extrabold text-[#17191E]">{me.data?.nickname ?? ""}</dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#969DA8]">이메일</dt>
              <dd className="mt-1 text-[15px] font-extrabold break-all text-[#17191E]">{me.data?.email ?? ""}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="py-6" aria-labelledby="bookmark-title">
        <h2 id="bookmark-title" className="mb-4 text-[15px] font-extrabold text-[#17191E]">내 즐겨찾기</h2>

        {favorites.isPending ? (
          <p role="status">즐겨찾기 목록을 불러오는 중이에요.</p>
        ) : favorites.isError ? (
          <p role="alert">즐겨찾기 목록을 불러오지 못했어요.</p>
        ) : bookmarkedMovieIds.length === 0 ? (
          <p className="rounded-[10px] border border-dashed border-[#D5D9E0] bg-white px-5 py-10 text-center text-[14px] text-[#606774]">
            아직 즐겨찾기한 영화가 없어요.{" "}
            <Link href="/" className="font-extrabold text-[#4C63E3] no-underline">영화 둘러보기</Link>
          </p>
        ) : isPending ? (
          <p role="status">즐겨찾기한 영화를 불러오는 중이에요.</p>
        ) : isError && movies.length === 0 ? (
          <p role="alert">즐겨찾기한 영화를 불러오지 못했어요.</p>
        ) : (
          <>
            <MovieGrid movies={movies} />
            <nav className="mt-10 flex items-center justify-center gap-3" aria-label="즐겨찾기 페이지 이동">
              <button
                type="button"
                aria-label="이전 페이지"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
                className="flex h-8 w-8 items-center justify-center disabled:opacity-30"
              >
                <img src="/icons/chevron-left.svg" alt="" aria-hidden="true" className="h-5 w-5" />
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-current={currentPage === value ? "page" : undefined}
                  onClick={() => setPage(value)}
                  className={`h-8 min-w-8 rounded-[6px] px-2 text-[13px] font-extrabold ${
                    currentPage === value ? "bg-[#17191E] text-white" : "text-[#606774]"
                  }`}
                >
                  {value}
                </button>
              ))}
              <button
                type="button"
                aria-label="다음 페이지"
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
                className="flex h-8 w-8 items-center justify-center disabled:opacity-30"
              >
                <img src="/icons/chevron-right.svg" alt="" aria-hidden="true" className="h-5 w-5" />
              </button>
            </nav>
          </>
        )}
      </section>
    </main>
  );
}
