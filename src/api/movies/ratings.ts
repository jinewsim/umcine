import { apiClient } from "../api-client";
import { authApi, type ApiResponse } from "../auth-api";

interface RatingInput {
  score: number;
  comment: string;
}

export interface Rating {
  ratingId: number;
  movieId: number;
  score: number;
  comment: string | null;
}

export function getRatings(memberId: number, signal?: AbortSignal) {
  return apiClient.get(`members/${memberId}/ratings`, { signal }).json<Rating[]>();
}

export async function saveRating(movieId: number, body: RatingInput, ratingId?: number) {
  const response = ratingId === undefined
    ? await authApi.post("ratings", { json: { movieId, ...body } }).json<ApiResponse<Rating>>()
    : await authApi.patch(`ratings/${ratingId}`, { json: body }).json<ApiResponse<Rating>>();
  return response.result;
}

export async function deleteRating(ratingId: number) {
  await authApi.delete(`ratings/${ratingId}`);
}
