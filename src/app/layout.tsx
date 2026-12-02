import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { Header, HeaderView } from "@/components/layout/header";
import { Providers } from "./providers";
import "./globals.css";

// 여러 페이지에서 공통으로 쓰는 페이지 정보예요. 각 page.tsx의 title이 %s 자리에 들어가요.
export const metadata: Metadata = {
  title: {
    default: "UMCine",
    template: "%s | UMCine",
  },
  description: "TMDB 인기 영화를 둘러보고, 검색하고, 평점과 즐겨찾기를 남기는 영화 서비스예요.",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "UMCine",
    description: "TMDB 인기 영화를 둘러보고, 검색하고, 평점과 즐겨찾기를 남기는 영화 서비스예요.",
    siteName: "UMCine",
    locale: "ko_KR",
    type: "website",
  },
};

// TanStack Router의 routes/__root.tsx 역할을 해요.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <Providers>
          <div className="flex min-h-screen flex-col bg-[#F6F7F9]">
            {/*
              헤더는 usePathname으로 현재 메뉴를 표시해요.
              /movies/[movieId]처럼 빌드할 때 주소를 알 수 없는 페이지에서는 usePathname이 요청 시점까지 기다리므로
              Suspense로 감싸고, 그동안은 현재 메뉴 표시가 없는 같은 모양의 헤더를 보여 줘요.
            */}
            <Suspense fallback={<HeaderView pathname={null} />}>
              <Header />
            </Suspense>
            {children}
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
