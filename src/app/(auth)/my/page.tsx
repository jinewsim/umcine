import type { Metadata } from "next";
import { MyInfoPage } from "@/screens/my/my-info-page";

export const metadata: Metadata = {
  title: "내 정보",
};

// TanStack Router의 (authenticated)/_private/my/index.tsx 역할을 해요.
export default function Page() {
  return <MyInfoPage />;
}
