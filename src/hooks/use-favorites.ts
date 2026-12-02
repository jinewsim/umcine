import { useIsMutating, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addFavorite, getFavorites, getFavoriteStatus, removeFavorite } from "@/api/movies/favorites";
import { useMemberId } from "@/stores/auth-store";

const favoritesKey = (memberId: number | null) => ["favorites", memberId] as const;

export function useFavoritesQuery(enabled = true) {
  const memberId = useMemberId();
  return useQuery({
    queryKey: favoritesKey(memberId),
    queryFn: ({ signal }) => getFavorites(signal),
    enabled: memberId !== null && enabled,
    retry: false,
  });
}

export function useFavorite(movieId: number, isDetail: boolean) {
  const memberId = useMemberId();
  const queryClient = useQueryClient();
  const list = useFavoritesQuery(!isDetail);
  const statusKey = [...favoritesKey(memberId), movieId] as const;
  const status = useQuery({
    queryKey: statusKey,
    queryFn: ({ signal }) => getFavoriteStatus(movieId, signal),
    enabled: memberId !== null && isDetail,
    retry: false,
  });
  const query = isDetail ? status : list;
  const isFavorite = isDetail ? status.data ?? false : list.data?.some((item) => item.movieId === movieId) ?? false;
  const mutation = useMutation({
    mutationKey: statusKey,
    mutationFn: (favorite: boolean) => favorite ? removeFavorite(movieId) : addFavorite(movieId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: favoritesKey(memberId) }),
    onError: () => alert("즐겨찾기를 변경하지 못했어요. 다시 시도해 주세요."),
  });

  const isChanging = useIsMutating({ mutationKey: statusKey, exact: true }) > 0;
  return { isFavorite, query, mutation, isChanging };
}
