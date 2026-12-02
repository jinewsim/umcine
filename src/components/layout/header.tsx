"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useMeQuery } from "@/hooks/use-member";
import { useAuthStore } from "@/stores/auth-store";

/**
 * TanStack Router의 activeProps 대신 usePathname()으로 현재 주소를 읽어 메뉴를 직접 비교해요.
 * usePathname은 layout.tsx의 Suspense 안에서만 읽고, 모양은 HeaderView가 그려요.
 */
export function Header() {
  const pathname = usePathname();
  return <HeaderView pathname={pathname} />;
}

/** pathname이 null이면 (아직 주소를 모르는 Suspense fallback) 현재 메뉴 표시 없이 그려요. */
export function HeaderView({ pathname }: { pathname: string | null }) {
  const isLoggedIn = useAuthStore((state) => Boolean(state.accessToken));
  const me = useMeQuery();

  const isMoviePage =
    pathname === "/" || Boolean(pathname?.startsWith("/movies/"));

  const isSearchPage = pathname === "/search";

  const isMyPage = pathname === "/my" || Boolean(pathname?.startsWith("/my/"));

  const menuClass =
    "text-[14px] font-bold leading-[17px] no-underline";

  return (
    <header className="flex h-[91px] w-full items-center justify-between border-b border-[#E3E6EB] bg-white px-5 md:px-10 xl:px-20">
      <div className="flex items-center gap-[42px]">
        <Link
          href="/"
          className="flex h-[32px] shrink-0 items-center gap-[10px] no-underline"
        >
          <span className="flex h-[32px] w-[32px] items-center justify-center rounded-[8px] border-2 border-[#17191E]">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="3"
                y="6"
                width="18"
                height="15"
                rx="2"
                stroke="#17191E"
                strokeWidth="2"
              />
              <path
                d="M3 11H21M6 6L9 11M12 6L15 11M18 6L21 11"
                stroke="#17191E"
                strokeWidth="2"
              />
            </svg>
          </span>

          <span className="text-[20px] font-black leading-[24px] tracking-[-0.7px] text-[#17191E]">
            UMCine
          </span>
        </Link>

        <nav className="flex items-center gap-[30px]">
          <Link
            href="/"
            className={`${menuClass} ${
              isMoviePage
                ? "text-[#17191E] underline underline-offset-4"
                : "text-[#606774]"
            }`}
          >
            영화
          </Link>

          <Link
            href="/search"
            className={`${menuClass} ${
              isSearchPage
                ? "text-[#17191E] underline underline-offset-4"
                : "text-[#606774]"
            }`}
          >
            검색
          </Link>

          <Link
            href="/my"
            className={`${menuClass} whitespace-nowrap ${
              isMyPage
                ? "text-[#17191E] underline underline-offset-4"
                : "text-[#606774]"
            }`}
          >
            내 정보
          </Link>
        </nav>
      </div>

      <div className="flex h-[42px] items-center gap-[10px]">
        <Link
          href="/search"
          aria-label="영화 검색"
          className="flex h-[42px] w-[42px] items-center justify-center rounded-[8px] border border-[#E3E6EB] bg-white"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="10.8"
              cy="10.8"
              r="6.5"
              stroke="#606774"
              strokeWidth="2"
            />
            <path
              d="M16 16L21 21"
              stroke="#606774"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </Link>

        {isLoggedIn && me.isLoading ? (
          <span role="status" aria-label="내 정보 조회 중" className="h-[42px] w-24 animate-pulse rounded-lg bg-gray-200" />
        ) : (
        <Link
          href={isLoggedIn ? "/my" : "/login"}
          className={`flex h-[42px] shrink-0 items-center justify-center whitespace-nowrap rounded-[8px] border border-white bg-[#2563EB] px-[16px] font-['Pretendard'] text-[14px] leading-[17px] font-extrabold tracking-normal text-white no-underline ${
            isLoggedIn ? "min-w-[95px]" : "min-w-[71px]"
          }`}
        >
          {isLoggedIn ? "마이페이지" : "로그인"}
        </Link>
        )}
      </div>
    </header>
  );
}
