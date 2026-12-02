import { useAuthStore } from "@/stores/auth-store";
import { apiClient } from "./api-client";

export interface ApiResponse<T> {
  isSuccess: boolean;
  code: string;
  message: string;
  result: T;
}

export const authApi = apiClient.extend({
  hooks: {
    beforeRequest: [
      ({ request }) => {
        const { accessToken } = useAuthStore.getState();
        if (accessToken) request.headers.set("Authorization", `Bearer ${accessToken}`);
      },
    ],
    afterResponse: [
      ({ request, response }) => {
        const { accessToken, setAccessToken } = useAuthStore.getState();
        if (response.status === 401 && accessToken &&
          request.headers.get("Authorization") === `Bearer ${accessToken}`) {
          setAccessToken(null);
        }
      },
    ],
  },
});
