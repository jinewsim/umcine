import ky from "ky";
import { env } from "../config/env";

// baseUrl은 URL 규칙으로 합쳐져서, "/api"처럼 경로가 있으면 끝에 /가 있어야 "/api/auth/login"이 돼요.
// (끝에 /가 없으면 "auth/login"이 "/auth/login"으로 바뀌어요.)
const baseUrl = env.apiBaseUrl.endsWith("/") ? env.apiBaseUrl : `${env.apiBaseUrl}/`;

export const apiClient = ky.create({ baseUrl });
