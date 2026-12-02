import { authApi, type ApiResponse } from "../auth-api";

interface Favorite {
  favoriteId: number;
  movieId: number;
  createdAt: string;
}

export async function getFavorites(signal?: AbortSignal) {
  const response = await authApi.get("favorites", { signal }).json<ApiResponse<Favorite[]>>();
  return response.result;
}

export async function getFavoriteStatus(movieId: number, signal?: AbortSignal) {
  const response = await authApi.get(`favorites/${movieId}`, { signal })
    .json<ApiResponse<{ isFavorite: boolean }>>();
  return response.result.isFavorite;
}

export async function addFavorite(movieId: number) {
  await authApi.post("favorites", { json: { movieId } });
}

export async function removeFavorite(movieId: number) {
  await authApi.delete(`favorites/${movieId}`);
}
