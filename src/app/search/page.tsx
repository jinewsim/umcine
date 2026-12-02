import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchPage } from "@/screens/movies/search-page";

export const metadata: Metadata = {
  title: "영화 검색",
  description: "보고 싶은 영화를 제목으로 검색해요.",
};

// TanStack Router의 routes/search.tsx 역할을 해요.
// SearchPage는 useSearchParams로 ?query= 값을 읽어요. 쿼리 값은 요청을 받아야 알 수 있으므로
// Suspense로 감싸서 나머지 화면(헤더, 푸터)은 빌드할 때 미리 만들 수 있게 해요.
export default function Page() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 py-10 sm:px-10 xl:px-20" role="status">
          검색 화면을 준비하는 중이에요.
        </main>
      }
    >
      <SearchPage />
    </Suspense>
  );
}
