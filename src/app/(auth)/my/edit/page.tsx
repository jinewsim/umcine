import type { Metadata } from "next";
import { MyInfoEditPage } from "@/screens/my/my-info-edit-page";

export const metadata: Metadata = {
  title: "내 정보 수정",
};

// TanStack Router의 (authenticated)/_private/my/edit.tsx 역할을 해요.
export default function Page() {
  return <MyInfoEditPage />;
}
