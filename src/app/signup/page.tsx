import type { Metadata } from "next";
import { SignupPage } from "@/screens/auth/signup-page";

export const metadata: Metadata = {
  title: "회원가입",
};

// TanStack Router의 routes/signup.tsx 역할을 해요.
export default function Page() {
  return <SignupPage />;
}
