"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuthHydrated, useAuthStore } from "@/stores/auth-store";

/**
 * TanStack Router의 (authenticated)/_private.tsx 역할을 하는 로그인 전용 레이아웃이에요.
 * (auth)처럼 괄호로 감싼 폴더는 주소에 들어가지 않는 라우트 그룹이라, 이 안의 my 폴더는 /my 주소가 돼요.
 *
 * 토큰은 localStorage에 있어서 서버는 로그인 여부를 알 수 없어요.
 * 그래서 beforeLoad + redirect 대신, 브라우저에서 토큰을 다 불러온 뒤 검사하고 router.replace()로 이동해요.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const isHydrated = useAuthHydrated();
  const accessToken = useAuthStore((state) => state.accessToken);

  useEffect(() => {
    if (isHydrated && !accessToken) router.replace("/login");
  }, [isHydrated, accessToken, router]);

  if (!isHydrated || !accessToken) {
    return (
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 py-10 sm:px-10 xl:px-20" role="status">
        로그인 정보를 확인하는 중이에요.
      </main>
    );
  }

  return children;
}
