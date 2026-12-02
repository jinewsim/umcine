"use client";

import { useEffect, useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useAuthStore } from "@/stores/auth-store";
import { useBookmarkStore } from "@/stores/bookmark-store";

// 캐시 데이터를 1분 동안 최신 상태로 유지
const ONE_MINUTE = 60 * 1000;

/**
 * QueryClientProvider는 React Context를 사용하므로 Server Component인 layout.tsx에서 바로 쓸 수 없어요.
 * 그래서 "use client"를 붙인 이 컴포넌트로 분리했어요.
 */
export function Providers({ children }: { children: ReactNode }) {
  // 컴포넌트 밖에서 만들면 서버에서 여러 요청이 같은 캐시를 공유하게 되므로, 처음 렌더링할 때 한 번만 만들어요.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: ONE_MINUTE,
          },
        },
      }),
  );

  // localStorage는 브라우저에만 있으므로, 화면이 뜬 뒤에 저장된 토큰과 북마크를 불러와요.
  useEffect(() => {
    void useAuthStore.persist.rehydrate();
    void useBookmarkStore.persist.rehydrate();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
