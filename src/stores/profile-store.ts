import { create } from "zustand";
import { useMemberId } from "./auth-store";

interface ProfileImages {
  urls: Record<number, string>;
  setImage: (memberId: number, url: string) => void;
}

export const useProfileStore = create<ProfileImages>((set) => ({
  urls: {},
  setImage: (memberId, url) => set(({ urls }) => {
    if (urls[memberId] && urls[memberId] !== url) URL.revokeObjectURL(urls[memberId]);
    return { urls: { ...urls, [memberId]: url } };
  }),
}));

export function useProfileImage() {
  const memberId = useMemberId();
  return useProfileStore((state) => memberId === null ? null : state.urls[memberId] ?? null);
}
