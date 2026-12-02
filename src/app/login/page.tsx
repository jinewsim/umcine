import type { Metadata } from "next";
import { LoginPage } from "@/screens/auth/login-page";

export const metadata: Metadata = {
  title: "로그인",
};

// TanStack Router의 routes/login.tsx 역할을 해요.
// 이미 로그인한 경우 목록으로 보내는 검사는 토큰이 localStorage에 있어서 LoginPage(Client Component)에서 해요.
export default function Page() {
  return <LoginPage />;
}
