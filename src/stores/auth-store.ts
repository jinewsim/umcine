import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface AuthStore {
  accessToken: string | null;
  setAccessToken: (accessToken: string | null) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      accessToken: null,
      setAccessToken: (accessToken) => set({ accessToken }),
    }),
    {
      name: "umcine-auth-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ accessToken: state.accessToken }),
      // 서버에는 localStorage가 없으므로 서버 렌더링 중에는 저장소를 읽지 않아요.
      // 브라우저에 화면이 뜬 뒤 Providers의 useEffect에서 rehydrate()로 불러와요.
      skipHydration: true,
    },
  ),
);

export function getMemberId(token: string | null): number | null {
  if (!token) return null;
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { sub } = JSON.parse(atob(payload)) as { sub?: string };
    const id = Number(sub);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}

export function useMemberId() {
  return useAuthStore((state) => getMemberId(state.accessToken));
}

/**
 * localStorage에서 토큰을 다 불러왔는지 알려줘요.
 * 서버 렌더링과 브라우저의 첫 렌더링에서는 false라서 두 화면이 어긋나지 않아요.
 */
export function useAuthHydrated() {
  return useSyncExternalStore(
    (onChange) => useAuthStore.persist.onFinishHydration(onChange),
    () => useAuthStore.persist.hasHydrated(),
    () => false,
  );
}
