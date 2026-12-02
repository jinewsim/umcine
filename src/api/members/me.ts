import { authApi, type ApiResponse } from "../auth-api";

export interface MemberInfo {
  email: string;
  nickname: string;
  createdAt: string;
}

export async function getMe(signal?: AbortSignal) {
  const response = await authApi.get("members/me", { signal }).json<ApiResponse<MemberInfo>>();
  return response.result;
}

export async function updateMe(nickname: string) {
  const response = await authApi.patch("members/me", { json: { nickname } })
    .json<ApiResponse<MemberInfo>>();
  return response.result;
}
