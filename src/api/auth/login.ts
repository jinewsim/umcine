import { apiClient } from "../api-client";
import type { ApiResponse } from "../auth-api";

interface LoginRequest {
  email: string;
  password: string;
}

export async function login(body: LoginRequest) {
  const response = await apiClient.post("auth/login", { json: body })
    .json<ApiResponse<{ nickname: string; accessToken: string }>>();
  return response.result;
}
