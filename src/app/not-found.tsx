import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "페이지를 찾을 수 없어요",
};

// TanStack Router의 notFoundComponent 역할을 해요.
export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 py-10 sm:px-10 xl:px-20">
      페이지를 찾을 수 없어요.
    </main>
  );
}
