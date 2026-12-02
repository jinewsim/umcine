"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { searchMovies } from "../../api/movies/search-movies";
import { TmdbImage } from "../../components/movies/tmdb-image";
import { getTmdbPosterUrl } from "../../utils/movies/tmdb-image";
import { BookmarkButton } from "../../components/bookmark-button";

function SearchIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6" stroke="currentColor" strokeWidth="1.8" />
      <path d="m15 15 5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** 검색어를 URL(/search?query=...)에 담아 이동해요. 검색어가 없으면 /search로 이동해요. */
function getSearchHref(query: string) {
  return query ? `/search?${new URLSearchParams({ query })}` : "/search";
}

function SearchPageContent({ query }: { query?: string }) {
  const router = useRouter();
  const [searchText, setSearchText] = useState(query ?? "");

  const normalizedQuery = query?.trim() ?? "";

  // TanStack Query를 통한 검색 API 요청
  const searchQuery = useQuery({
    queryKey: ["movies", "search", { query: normalizedQuery }],
    queryFn: () => searchMovies({ query: normalizedQuery }),
    enabled: normalizedQuery.length > 0,
  });

  const searchResults = searchQuery.data?.results ?? [];

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextQuery = searchText.trim();
    router.push(getSearchHref(nextQuery));
  }

  if (!normalizedQuery) {
    return (
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center px-5 pt-[clamp(100px,14.5vw,209px)] sm:px-10 xl:px-20">
        <h1 className="mb-9 text-center text-[32px] leading-[1.15] font-bold tracking-[-1.5px] text-[#17191E] sm:text-[46px] sm:tracking-[-2.3px]">
          어떤 영화를 찾고 있나요?
        </h1>
        <form
          onSubmit={handleSubmit}
          className="flex h-[74px] w-full max-w-[790px] items-center gap-[14px] rounded-[12px] border-2 border-[#17191E] bg-white pr-[14px] pl-[21px] shadow-[0_12px_34px_rgba(17,19,24,0.08)]"
        >
          <span className="shrink-0 text-[#606774]">
            <SearchIcon />
          </span>
          <input
            aria-label="영화 제목"
            autoFocus
            placeholder="예: 스파이더맨"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            className="min-w-0 flex-1 bg-transparent text-[17px] text-[#17191E] outline-none placeholder:text-[#969DA8]"
          />
          <button
            type="submit"
            className="h-[42px] shrink-0 rounded-[8px] bg-[#17191E] px-4 text-[14px] font-extrabold text-white"
          >
            검색
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 pt-6 pb-12 sm:px-10 xl:px-20">
      <h1 className="mb-[17px] text-[38px] leading-[44px] font-bold tracking-[-1.71px] text-[#17191E]">
        영화 검색
      </h1>

      <form
        onSubmit={handleSubmit}
        className="flex h-[54px] items-center gap-3 rounded-[9px] border border-[#E3E6EB] bg-white px-[10px] pl-[15px] sm:gap-[18px]"
      >
        <span className="shrink-0 text-[#606774]">
          <SearchIcon />
        </span>
        <input
          aria-label="검색어"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          className="min-w-0 flex-1 text-[14px] font-bold text-[#17191E] outline-none"
        />
        <button
          type="button"
          aria-label="검색어 지우기"
          onClick={() => {
            setSearchText("");
            router.push(getSearchHref(""));
          }}
          className="flex h-6 w-6 shrink-0 items-center justify-center text-[#606774]"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </button>
        <button
          type="submit"
          className="h-[42px] shrink-0 rounded-[8px] bg-[#17191E] px-4 text-[14px] font-extrabold text-white"
        >
          다시 검색
        </button>
      </form>

      <div className="mt-2 flex min-h-[54px] items-center justify-between gap-4 border-y border-[#E3E6EB]">
        <h2 className="text-[18px] font-bold text-[#17191E]">
          ‘{query}’ 검색 결과
        </h2>
        <span className="shrink-0 text-[12px] text-[#969DA8]">
          영화 {searchQuery.data?.total_results ?? 0}편 · 1페이지
        </span>
      </div>

      {searchQuery.isLoading ? (
        <p role="status" className="py-20 text-center">
          검색 결과를 불러오는 중이에요.
        </p>
      ) : searchQuery.isError ? (
        <p role="alert" className="py-20 text-center">
          검색 결과를 불러오지 못했어요.
        </p>
      ) : searchResults.length === 0 ? (
        <p className="py-20 text-center text-[14px] text-[#969DA8]">
          검색 결과가 없어요.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-x-10 lg:grid-cols-2">
          {searchResults.map((movie) => (
            <article
              key={movie.id}
              className="flex min-h-[240px] gap-[18px] border-b border-[#E3E6EB] py-5"
            >
              <Link
                href={`/movies/${movie.id}`}
                className="shrink-0"
              >
                <TmdbImage
                  src={getTmdbPosterUrl(movie.poster_path)}
                  alt={`${movie.title} 포스터`}
                  className="h-[190px] w-[126px] rounded-[10px] bg-[#E3E6EB] object-cover"
                />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col gap-2 pt-1">
                <h3 className="text-[18px] leading-6 font-bold text-[#17191E]">
                  {movie.title}
                </h3>
                <div className="flex flex-wrap gap-x-2 text-[12px] text-[#969DA8]">
                  <span>{movie.original_title}</span>
                  <span>{movie.release_date}</span>
                </div>
                <p className="line-clamp-3 text-[12.5px] leading-5 text-[#606774]">
                  {movie.overview}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <BookmarkButton
                    movieId={movie.id}
                    movieTitle={movie.title}
                    variant="inline"
                  />
                  <Link
                    href={`/movies/${movie.id}`}
                    className="w-fit text-[12px] font-extrabold text-[#2563EB] no-underline"
                  >
                    상세 보기 →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

/**
 * useSearch 대신 useSearchParams().get("query")로 쿼리 값을 읽어요.
 * useSearchParams는 app/search/page.tsx의 Suspense 안에서 렌더링돼요.
 */
export function SearchPage() {
  const query = useSearchParams().get("query") ?? undefined;
  return <SearchPageContent key={query ?? ""} query={query} />;
}
